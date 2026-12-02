/**
 * Observation publique Android du partage Wi-Fi, sans démarrage ni modification du point d’accès.
 * La classe API 36 reste isolée pour que l’application se charge aussi sur Android plus ancien.
 */
package fr.kuikuiz.probe;

import android.content.Context;
import android.os.Build;
import java.util.*;
import java.util.function.Consumer;

final class AndroidHotspotDiscovery {
    static AutoCloseable observe(Context context,Consumer<Set<String>> changed,Consumer<String> unavailable){
        if(Build.VERSION.SDK_INT<36){unavailable.accept("Détection automatique du point d’accès indisponible sur cette version Android.");return ()->{};}
        try{return new Api36(context,changed);}
        catch(RuntimeException|LinkageError error){unavailable.accept("Détection automatique indisponible ; choisissez le réseau manuellement.");return ()->{};}
    }
    @android.annotation.TargetApi(36)
    private static final class Api36 implements AutoCloseable {
        private final android.net.TetheringManager manager;
        private final android.net.TetheringManager.TetheringEventCallback callback;
        Api36(Context context,Consumer<Set<String>> changed){
            manager=context.getSystemService(android.net.TetheringManager.class);
            if(manager==null)throw new IllegalStateException("tethering-unavailable");
            callback=new android.net.TetheringManager.TetheringEventCallback(){
                @Override public void onTetheredInterfacesChanged(Set<android.net.TetheringInterface> interfaces){
                    Set<String> names=new HashSet<>();
                    for(android.net.TetheringInterface item:interfaces)if(item.getType()==android.net.TetheringManager.TETHERING_WIFI)names.add(item.getInterface());
                    changed.accept(names);
                }
            };
            manager.registerTetheringEventCallback(context.getMainExecutor(),callback);
        }
        @Override public void close(){manager.unregisterTetheringEventCallback(callback);}
    }
}
