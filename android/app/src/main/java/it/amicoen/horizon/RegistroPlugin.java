// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
package it.amicoen.horizon;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.List;

/**
 * Registro del volo a schermo spento (vedi RegistroVoloService).
 * avvia()  accende il servizio (solo con l'app in primo piano e il permesso di posizione dato);
 * ferma()  lo spegne; stato() dice se è acceso;
 * leggi({dopo}) restituisce i punti registrati dopo quell'ora; svuota({fino}) toglie quelli già messi nel diario.
 */
@CapacitorPlugin(name = "Registro")
public class RegistroPlugin extends Plugin {

    @Override
    protected void handleOnResume() { RegistroVoloService.appVisibile = true; super.handleOnResume(); }

    @Override
    protected void handleOnPause() { RegistroVoloService.appVisibile = false; super.handleOnPause(); }

    @PluginMethod
    public void avvia(PluginCall call) {
        Context c = getContext();
        if (ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            call.reject("permesso di posizione non dato"); return;
        }
        // Android 13 e oltre: senza il permesso delle notifiche il servizio funziona lo stesso, ma la notifica non si vede.
        // Si chiede una volta sola.
        if (Build.VERSION.SDK_INT >= 33 && getActivity() != null
                && ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            SharedPreferences sp = c.getSharedPreferences("registro", Context.MODE_PRIVATE);
            if (!sp.getBoolean("chiesto_notifiche", false)) {
                sp.edit().putBoolean("chiesto_notifiche", true).apply();
                try { ActivityCompat.requestPermissions(getActivity(), new String[]{Manifest.permission.POST_NOTIFICATIONS}, 5171); } catch (Exception ignored) { }
            }
        }
        RegistroVoloService.appVisibile = true;
        try { ContextCompat.startForegroundService(c, new Intent(c, RegistroVoloService.class)); }
        catch (Exception e) { call.reject("servizio non avviato: " + e.getMessage()); return; }
        JSObject r = new JSObject();
        r.put("ok", true);
        call.resolve(r);
    }

    @PluginMethod
    public void ferma(PluginCall call) {
        Context c = getContext();
        try { c.startService(new Intent(c, RegistroVoloService.class).setAction(RegistroVoloService.AZIONE_FERMA)); } catch (Exception ignored) { }
        call.resolve();
    }

    @PluginMethod
    public void stato(PluginCall call) {
        JSObject r = new JSObject();
        r.put("attivo", RegistroVoloService.attivo);
        r.put("ultimo", RegistroVoloService.ultimoPunto);
        call.resolve(r);
    }

    @PluginMethod
    public void leggi(PluginCall call) {
        long dopo = call.getLong("dopo", 0L);
        List<double[]> pts = RegistroVoloService.leggi(getContext(), dopo);
        JSArray a = new JSArray();
        for (double[] p : pts) {
            JSArray q = new JSArray();
            q.put((long) p[0]);
            for (int i = 1; i < p.length; i++) q.put(Double.isNaN(p[i]) ? JSObject.NULL : p[i]);
            a.put(q);
        }
        JSObject r = new JSObject();
        r.put("pts", a);
        call.resolve(r);
    }

    @PluginMethod
    public void svuota(PluginCall call) {
        long fino = call.getLong("fino", 0L);
        RegistroVoloService.svuota(getContext(), fino);
        call.resolve();
    }
}
