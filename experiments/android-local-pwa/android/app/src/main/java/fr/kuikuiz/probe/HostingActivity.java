/**
 * Adaptateur Android du choix Serveur/Local, accessible depuis l’application et le navigateur.
 * Ne reçoit ni adresse distante arbitraire ni jeton. L’hôte local est lancé par un geste explicite ;
 * le navigateur est ouvert sur une IPv4 LAN choisie, jamais sur loopback pour le QR partagé.
 */
package fr.kuikuiz.probe;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.widget.*;
import java.net.*;
import java.util.*;

public final class HostingActivity extends Activity {
    private final Handler handler=new Handler();
    private final List<String> addresses=new ArrayList<>();
    private Spinner operation,mode,quiz,network;
    private TextView message;
    private Button launch;
    private Uri request;
    private boolean waiting;
    private long deadline;
    private String selectedAddress;
    private final Runnable awaitHost=new Runnable(){public void run(){
        if(!waiting)return;
        if(QuizService.localReady()){
            waiting=false;launch.setEnabled(true);
            try{openAnimator("http://"+selectedAddress+":8080");}
            catch(Exception e){message.setText("Hébergement actif. Impossible d’ouvrir le navigateur ; réessayez.");}
        }else if(android.os.SystemClock.elapsedRealtime()>deadline){
            waiting=false;launch.setEnabled(true);message.setText("Démarrage non confirmé. Consultez le diagnostic dans l’application ; aucune partie Internet n’a été créée.");
        }else handler.postDelayed(this,300);
    }};

    private Spinner select(LinearLayout layout,String title,String... values){
        TextView label=new TextView(this);label.setText(title);layout.addView(label);
        Spinner spinner=new Spinner(this);spinner.setAdapter(new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,values));layout.addView(spinner);return spinner;
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);request=getIntent().getData();
        if(request!=null&&(!"kuikuiz".equals(request.getScheme())||!"host".equals(request.getHost()))){finish();return;}
        ScrollView scroll=new ScrollView(this);LinearLayout layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);layout.setPadding(28,48,28,28);scroll.addView(layout);
        TextView title=new TextView(this);title.setText("Kuikuiz — Nouvelle partie");title.setTextSize(24);layout.addView(title);
        mode=select(layout,"Mode de la partie","Quiz","Buzzer");
        operation=select(layout,"Mode de fonctionnement","Local · ce téléphone héberge","Serveur Internet");
        quiz=select(layout,"Choix du quiz","Culture générale · 3 questions","Musique 1 · 5 questions","Musique 2 · 5 questions");
        mode.setSelection("buzzer".equals(param("mode"))?1:0);quiz.setSelection("music2".equals(param("quiz"))?2:"music".equals(param("quiz"))?1:0);
        mode.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){public void onNothingSelected(android.widget.AdapterView<?> a){}public void onItemSelected(android.widget.AdapterView<?> a,android.view.View v,int p,long id){quiz.setEnabled(p==0);}});
        TextView explanation=new TextView(this);explanation.setText("En local, activez le point d’accès du téléphone et choisissez son adresse ci-dessous. Les joueurs devront s’y connecter. Les réponses resteront sur ce téléphone, même si Internet reste actif. Le quiz embarqué ou déjà préparé sera utilisé.");layout.addView(explanation);
        network=select(layout,"Adresse à partager aux joueurs","Actualiser les adresses");
        Button refresh=new Button(this);refresh.setText("Actualiser les adresses réseau");layout.addView(refresh);refresh.setOnClickListener(v->refreshAddresses());
        message=new TextView(this);message.setTextIsSelectable(true);layout.addView(message);
        launch=new Button(this);launch.setText("Continuer vers la création de partie");layout.addView(launch);launch.setOnClickListener(v->begin());
        setContentView(scroll);refreshAddresses();
    }
    private String param(String key){return request==null?null:request.getQueryParameter(key);}
    private void refreshAddresses(){
        addresses.clear();List<String> labels=new ArrayList<>();labels.add("Choisir l’adresse du réseau des joueurs");addresses.add(null);
        try{
            for(NetworkInterface nic:Collections.list(NetworkInterface.getNetworkInterfaces())){
                if(!nic.isUp()||nic.isLoopback()||nic.isPointToPoint())continue;
                String name=nic.getName();if(name.startsWith("rmnet")||name.startsWith("ccmni")||name.startsWith("tun")||name.startsWith("p2p"))continue;
                for(InetAddress ip:Collections.list(nic.getInetAddresses()))if(ip instanceof Inet4Address&&ip.isSiteLocalAddress()){
                    addresses.add(ip.getHostAddress());labels.add(ip.getHostAddress()+" · "+name);
                }
            }
        }catch(Exception e){message.setText("Impossible de lire les adresses. Activez le point d’accès puis actualisez.");}
        network.setAdapter(new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,labels));
        if(addresses.size()==2)network.setSelection(1);
    }
    private void begin(){
        if(operation.getSelectedItemPosition()==1){openAnimator("https://jeu.ddns.net");return;}
        int index=network.getSelectedItemPosition();
        if(index<=0||index>=addresses.size()){message.setText("Activez le point d’accès, actualisez et choisissez son adresse réseau.");return;}
        selectedAddress=addresses.get(index);
        // Refuser une adresse devenue obsolète, sans choisir silencieusement le Wi-Fi amont.
        try{if(NetworkInterface.getByInetAddress(InetAddress.getByName(selectedAddress))==null)throw new Exception();}
        catch(Exception e){message.setText("Cette adresse n’est plus active. Actualisez les adresses réseau.");return;}
        if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},20);return;}
        if(QuizService.secureRunning()){message.setText("Un hébergement HTTPS de laboratoire est actif. Arrêtez-le depuis le diagnostic Android avant de lancer le mode local.");return;}
        try{
            startForegroundService(new Intent(this,QuizService.class));waiting=true;launch.setEnabled(false);deadline=android.os.SystemClock.elapsedRealtime()+45000;
            message.setText("Démarrage de l’hébergement local…");handler.post(awaitHost);
        }catch(Exception e){message.setText("Impossible de démarrer l’hébergement local. Revenez dans l’application et réessayez.");}
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==20){if(results.length>0&&results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED)begin();else message.setText("Autorisez les notifications de l’hôte dans les réglages Android, puis réessayez.");}
    }
    private void openAnimator(String origin){
        Uri.Builder url=Uri.parse(origin+"/animateur").buildUpon().appendQueryParameter("new","1")
            .appendQueryParameter("mode",mode.getSelectedItemPosition()==1?"buzzer":"quiz")
            .appendQueryParameter("quiz",quiz.getSelectedItemPosition()==2?"music2":quiz.getSelectedItemPosition()==1?"music":"classic");
        if("1".equals(param("laboratory"))){url.appendQueryParameter("laboratory","1");for(String key:new String[]{"label","scenario","network"}){String value=param(key);if(value!=null)url.appendQueryParameter(key,value.substring(0,Math.min(120,value.length())));}}
        startActivity(new Intent(Intent.ACTION_VIEW,url.build()).addCategory(Intent.CATEGORY_BROWSABLE));
    }
    @Override protected void onDestroy(){waiting=false;handler.removeCallbacks(awaitHost);super.onDestroy();}
}
