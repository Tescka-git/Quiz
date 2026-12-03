/** Sélection pure des adresses : aucune déduction à partir de wlanN ou d’un préfixe IP. */
package fr.kuikuiz.probe;

import java.util.List;

final class LocalNetworkSelection {
    enum Kind { HOTSPOT, WIFI, ETHERNET, OTHER }
    static final class Choice {
        final String address,iface;
        final Kind kind;
        Choice(String address,String iface,Kind kind){this.address=address;this.iface=iface;this.kind=kind;}
        String key(){return iface+"/"+address+"/"+kind;}
        String label(){
            switch(kind){
                case HOTSPOT:return "Point d’accès de ce téléphone";
                case WIFI:return "Réseau Wi-Fi connecté";
                case ETHERNET:return "Réseau Ethernet connecté";
                default:return "Autre réseau local";
            }
        }
    }
    // Index 0 réservé à « Choisir un réseau ». Un choix manuel disparu n’est jamais remplacé.
    static int choose(List<Choice> choices,String previous,boolean manual){
        if(manual){for(int i=0;i<choices.size();i++)if(choices.get(i).key().equals(previous))return i+1;return 0;}
        int match=0;
        for(int i=0;i<choices.size();i++)if(choices.get(i).kind==Kind.HOTSPOT){if(match!=0)return 0;match=i+1;}
        return match!=0?match:choices.size()==1?1:0;
    }
    // L’accès navigateur appartient à une origine : jamais de repli d’une ancienne adresse vers une autre.
    static Choice resume(List<Choice> choices,String previousAddress,Choice selected){
        if(previousAddress!=null&&!previousAddress.isEmpty()){
            for(Choice choice:choices)if(choice.address.equals(previousAddress))return choice;
            return null;
        }
        return selected;
    }
}
