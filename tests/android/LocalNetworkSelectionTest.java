package fr.kuikuiz.probe;

import java.util.*;

/** Scénarios de choix réseau sans appareil : ambiguïtés et conservation du choix utilisateur. */
public final class LocalNetworkSelectionTest {
    static LocalNetworkSelection.Choice choice(String ip,String nic,LocalNetworkSelection.Kind kind){return new LocalNetworkSelection.Choice(ip,nic,kind);}
    static void expect(int actual,int expected){if(actual!=expected)throw new AssertionError("Sélection "+actual+", attendu "+expected);}
    public static void main(String[] args){
        LocalNetworkSelection.Choice wifi=choice("192.168.1.21","wlan0",LocalNetworkSelection.Kind.WIFI);
        // L’interface wlan0 peut aussi être le point d’accès sur un autre appareil.
        LocalNetworkSelection.Choice hotspot=choice("10.186.21.94","wlan0",LocalNetworkSelection.Kind.HOTSPOT);
        List<LocalNetworkSelection.Choice> two=Arrays.asList(wifi,hotspot);
        expect(LocalNetworkSelection.choose(two,null,false),2);
        expect(LocalNetworkSelection.choose(two,wifi.key(),true),1);
        expect(LocalNetworkSelection.choose(Arrays.asList(wifi),hotspot.key(),true),0);
        expect(LocalNetworkSelection.choose(two,null,true),0);
        expect(LocalNetworkSelection.choose(Collections.emptyList(),null,false),0);
        expect(LocalNetworkSelection.choose(Arrays.asList(wifi),null,false),1);
        expect(LocalNetworkSelection.choose(Arrays.asList(wifi,choice("10.0.0.1","wlan2",LocalNetworkSelection.Kind.OTHER)),null,false),0);
        expect(LocalNetworkSelection.choose(Arrays.asList(hotspot,choice("10.0.0.1","ap0",LocalNetworkSelection.Kind.HOTSPOT)),null,false),0);
        if(!hotspot.label().equals("Point d’accès de ce téléphone")||hotspot.label().contains("10."))throw new AssertionError("Libellé public incorrect");
        if(LocalNetworkSelection.resume(two,hotspot.address,wifi)!=hotspot)throw new AssertionError("La reprise doit conserver l’ancienne adresse");
        if(LocalNetworkSelection.resume(Arrays.asList(wifi),hotspot.address,wifi)!=null)throw new AssertionError("Aucun repli de reprise sur une autre adresse");
        if(LocalNetworkSelection.resume(two,"",wifi)!=wifi||LocalNetworkSelection.resume(two,"",null)!=null)throw new AssertionError("Migration sans ancienne adresse : choix explicite requis");
        System.out.println("PASS : point d’accès unique prioritaire, choix manuel conservé, disparition sans repli, ambiguïtés et libellés sans IP.");
    }
}
