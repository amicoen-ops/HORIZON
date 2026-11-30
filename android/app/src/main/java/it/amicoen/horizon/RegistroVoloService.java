// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
package it.amicoen.horizon;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Registra il volo anche a schermo spento.
 *
 * Spegnendo lo schermo con il tasto del telefono, Android ferma la WebView: niente GPS, niente diario. Questo servizio
 * (in primo piano, con la notifica fissa «HORIZON registra il volo») tiene acceso il GPS e scrive un punto ogni 2 secondi
 * in un file dell'app. Quando l'app torna in primo piano, il JavaScript legge i punti (RegistroPlugin.leggi), li mette
 * nel diario come se li avesse visti dal vivo e svuota il file.
 *
 * Si ferma da solo quando l'app non è in primo piano e da 20 minuti non c'è movimento oltre i 20 km/h (il volo è finito
 * o non è mai cominciato), oppure dal tasto «Ferma» della notifica. Mai mentre si vola.
 */
public class RegistroVoloService extends Service implements LocationListener {

    static final String CANALE = "registro_volo";
    static final int ID_NOTIFICA = 517;
    static final String AZIONE_FERMA = "it.amicoen.horizon.FERMA_REGISTRO";
    static final String FILE = "volo_fondo.csv";
    static final Object LOCK = new Object();               // il servizio scrive, il plugin legge e svuota: mai insieme

    /** L'app è in primo piano (lo aggiorna RegistroPlugin): con l'app aperta il servizio non si ferma da solo. */
    static volatile boolean appVisibile = true;
    static volatile boolean attivo = false;
    static volatile long ultimoPunto = 0;                  // ora (ms) dell'ultimo punto scritto, per lo stato nell'app

    private static final long PASSO_MS = 2000;              // un punto ogni 2 s, come il diario dell'app
    private static final long RIPOSO_MS = 20 * 60_000L;     // fermo da 20 minuti e app chiusa: il servizio si spegne
    private static final double VELOCE_MS = 20 / 3.6;       // oltre 20 km/h si considera in movimento

    private LocationManager lm;
    private Handler h;
    private long ultimoScritto = 0;
    private long ultimoMovimento = 0;                       // SystemClock.elapsedRealtime dell'ultimo punto veloce
    private Location prec = null;

    static File file(Context c) { return new File(c.getFilesDir(), FILE); }

    @Override
    public void onCreate() {
        super.onCreate();
        h = new Handler(Looper.getMainLooper());
        lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && AZIONE_FERMA.equals(intent.getAction())) { ferma(); return START_NOT_STICKY; }
        try {
            Notification n = notifica();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) startForeground(ID_NOTIFICA, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(ID_NOTIFICA, n);
        } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }   // Android non lo permette (permesso tolto, app in secondo piano)
        if (!attivo) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED || lm == null) { ferma(); return START_NOT_STICKY; }
            try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000, 0, this, Looper.getMainLooper()); }
            catch (Exception e) { ferma(); return START_NOT_STICKY; }
            attivo = true;
            ultimoMovimento = SystemClock.elapsedRealtime();
            pulisciVecchio();
            h.postDelayed(controllo, 60_000);
        }
        return START_NOT_STICKY;                            // se Android lo chiude non si riavvia da solo: lo riaccende l'app
    }

    /** Ogni minuto: app chiusa e niente movimento da 20 minuti → il servizio si spegne. */
    private final Runnable controllo = new Runnable() {
        @Override public void run() {
            if (!attivo) return;
            if (!appVisibile && SystemClock.elapsedRealtime() - ultimoMovimento > RIPOSO_MS) { ferma(); return; }
            h.postDelayed(this, 60_000);
        }
    };

    @Override
    public void onLocationChanged(Location l) {
        long t = l.getTime() > 0 ? l.getTime() : System.currentTimeMillis();
        double v = l.hasSpeed() ? l.getSpeed() : (prec != null && t > prec.getTime() ? l.distanceTo(prec) * 1000.0 / (t - prec.getTime()) : 0);
        prec = l;
        if (v > VELOCE_MS) ultimoMovimento = SystemClock.elapsedRealtime();
        if (t - ultimoScritto < PASSO_MS - 100) return;
        ultimoScritto = t;
        String riga = String.format(Locale.US, "%d,%.6f,%.6f,%.1f,%.2f,%.0f\n", t, l.getLatitude(), l.getLongitude(),
                l.hasAltitude() ? l.getAltitude() : Double.NaN, v, l.hasAccuracy() ? l.getAccuracy() : 99.0);
        synchronized (LOCK) {
            try (FileWriter w = new FileWriter(file(this), true)) { w.write(riga); ultimoPunto = t; } catch (Exception ignored) { }
        }
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }

    /** Punti di più di 2 giorni fa rimasti nel file (app mai riaperta): non servono più. */
    private void pulisciVecchio() {
        synchronized (LOCK) {
            File f = file(this);
            if (f.exists() && System.currentTimeMillis() - f.lastModified() > 48 * 3600_000L) f.delete();
        }
    }

    private void ferma() {
        attivo = false;
        if (h != null) h.removeCallbacks(controllo);
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) { }
        try { stopForeground(STOP_FOREGROUND_REMOVE); } catch (Exception ignored) { }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        attivo = false;
        if (h != null) h.removeCallbacks(controllo);
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) { }
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    private Notification notifica() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null && nm.getNotificationChannel(CANALE) == null) {
            NotificationChannel ch = new NotificationChannel(CANALE, "Registrazione del volo", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Tiene il GPS acceso a schermo spento per non perdere il volo nel diario");
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent apri = getPackageManager().getLaunchIntentForPackage(getPackageName());
        PendingIntent piApri = apri != null ? PendingIntent.getActivity(this, 0, apri, fl) : null;
        PendingIntent piFerma = PendingIntent.getService(this, 1, new Intent(this, RegistroVoloService.class).setAction(AZIONE_FERMA), fl);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CANALE)
                .setSmallIcon(R.drawable.ic_stat_volo)
                .setContentTitle("HORIZON registra il volo")
                .setContentText("Anche a schermo spento: la traccia va nel diario")
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setCategory(NotificationCompat.CATEGORY_NAVIGATION)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .addAction(0, "Ferma", piFerma);
        if (piApri != null) b.setContentIntent(piApri);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) b.setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    /** Punti scritti dopo l'ora «dopo» (ms): [t, lat, lon, quota m ellissoide (NaN se manca), velocità m/s, precisione m]. */
    static List<double[]> leggi(Context c, long dopo) {
        List<double[]> out = new ArrayList<>();
        synchronized (LOCK) {
            File f = file(c);
            if (!f.exists()) return out;
            try (BufferedReader r = new BufferedReader(new FileReader(f))) {
                String s;
                while ((s = r.readLine()) != null) {
                    String[] p = s.split(",");
                    if (p.length < 6) continue;
                    try {
                        long t = Long.parseLong(p[0]);
                        if (t <= dopo) continue;
                        out.add(new double[]{t, Double.parseDouble(p[1]), Double.parseDouble(p[2]), Double.parseDouble(p[3]), Double.parseDouble(p[4]), Double.parseDouble(p[5])});
                    } catch (NumberFormatException ignored) { }      // riga a metà (telefono spento mentre scriveva)
                }
            } catch (Exception ignored) { }
        }
        return out;
    }

    /** Toglie dal file i punti fino all'ora «fino» (ms) compresa: sono già nel diario. */
    static void svuota(Context c, long fino) {
        synchronized (LOCK) {
            File f = file(c);
            if (!f.exists()) return;
            StringBuilder resto = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new FileReader(f))) {
                String s;
                while ((s = r.readLine()) != null) {
                    int i = s.indexOf(',');
                    if (i <= 0) continue;
                    try { if (Long.parseLong(s.substring(0, i)) > fino) resto.append(s).append('\n'); } catch (NumberFormatException ignored) { }
                }
            } catch (Exception ignored) { }
            if (resto.length() == 0) { f.delete(); return; }
            try (FileWriter w = new FileWriter(f, false)) { w.write(resto.toString()); } catch (Exception ignored) { }
        }
    }
}
