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
    private List<LocalNetworkSelection.Choice> networks=new ArrayList<>();
    private Set<String> hotspotInterfaces=new HashSet<>();
    private AutoCloseable hotspotObserver;
    private boolean observing,manualNetworkChoice;
    private String selectedNetworkKey,networkSignature="",discoveryStatus="Lecture du point d’accès en cours…";
    private int networkGeneration,discoveryGeneration;
    private Spinner operation,mode,quiz,network;
    private TextView message,networkState,networkDetails,preparationState,hostingState,resumeHint;
    private Button launch,refresh,prepare,download,stop,resume;
    private ProgressBar preparationProgress;
    private LinearLayout localOptions,preparationPanel,trialFields,hostingPanel;
    private CheckBox laboratory;
    private EditText trialLabel,trialScenario;
    private Spinner trialNetwork;
    private Uri request;
    private boolean waiting,launchAfterPreparation,resuming;
    private long deadline;
    private String selectedAddress;
    private LocalNetworkSelection.Choice launchNetwork;
    private final Runnable networkRefresh=new Runnable(){public void run(){
        if(operation.getSelectedItemPosition()==0&&!waiting)refreshAddresses();
        renderPreparation();
        if(launchAfterPreparation&&!QuizService.preparation().busy){
            launchAfterPreparation=false;
            if(QuizService.preparation().ready&&quizKey().equals(QuizService.preparation().quiz))startLocal();
        }
        handler.postDelayed(this,1000);
    }};
    private final Runnable awaitHost=new Runnable(){public void run(){
        if(!waiting)return;
        if(QuizService.localReady()){
            waiting=false;renderMode();
            if(!networkStillAvailable(launchNetwork)||(launchNetwork.kind==LocalNetworkSelection.Kind.HOTSPOT&&!hotspotInterfaces.contains(launchNetwork.iface))){message.setText("L’hébergement est actif mais le réseau choisi a changé. Actualisez les réseaux avant de continuer.");return;}
            try{if(resuming)openResume("http://"+selectedAddress+":8080");else openAnimator("http://"+selectedAddress+":8080");}
            catch(Exception e){message.setText("Hébergement actif. Impossible d’ouvrir le navigateur ; réessayez.");}
        }else if(android.os.SystemClock.elapsedRealtime()>deadline){
            waiting=false;renderMode();message.setText("Démarrage non confirmé. Consultez le diagnostic dans l’application ; aucune partie Internet n’a été créée.");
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
        TextView title=new TextView(this);title.setText("Kuikuiz");title.setTextSize(24);layout.addView(title);
        hostingPanel=new LinearLayout(this);hostingPanel.setOrientation(LinearLayout.VERTICAL);layout.addView(hostingPanel);
        hostingState=new TextView(this);hostingState.setTextSize(18);hostingPanel.addView(hostingState);
        mode=select(layout,"Mode de la partie","Quiz","Buzzer");
        operation=select(layout,"Mode de fonctionnement","Local · ce téléphone héberge","Serveur Internet");
        resume=new Button(this);resume.setText("Reprendre ma partie");layout.addView(resume);resume.setOnClickListener(v->resume());
        resumeHint=new TextView(this);layout.addView(resumeHint);
        quiz=select(layout,"Choix du quiz","Culture générale · 3 questions","Musique 1 · 10 questions","Musique 2 · 5 questions",
            "Culture générale — entre collègues · 10 questions","Metal en live · 10 questions","Répétition — les formats · 11 questions");
        mode.setSelection("buzzer".equals(param("mode"))?1:0);
        int selectedQuiz=java.util.Arrays.asList("classic","music","music2","colleagues","metal","formats").indexOf(param("quiz"));
        quiz.setSelection(Math.max(0,selectedQuiz));
        preparationPanel=new LinearLayout(this);preparationPanel.setOrientation(LinearLayout.VERTICAL);layout.addView(preparationPanel);
        preparationState=new TextView(this);preparationState.setTextSize(18);preparationPanel.addView(preparationState);
        preparationProgress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);preparationProgress.setMax(100);preparationPanel.addView(preparationProgress);
        prepare=new Button(this);prepare.setText("Préparer sur ce téléphone");preparationPanel.addView(prepare);prepare.setOnClickListener(v->{QuizService.prepareLocal(this,quizKey(),false);renderPreparation();});
        download=new Button(this);download.setText("Télécharger le quiz depuis le serveur");preparationPanel.addView(download);download.setOnClickListener(v->{QuizService.prepareLocal(this,quizKey(),true);renderPreparation();});
        stop=new Button(this);stop.setText("Arrêter l’hébergement");hostingPanel.addView(stop);stop.setOnClickListener(v->{
            new android.app.AlertDialog.Builder(this).setMessage("Arrêter l’hébergement ? Les joueurs seront déconnectés ; les réponses enregistrées seront conservées.")
                .setPositiveButton("Arrêter",(dialog,which)->{startService(new Intent(this,QuizService.class).setAction("STOP"));message.setText("Arrêt de l’hébergement demandé…");})
                .setNegativeButton("Annuler",null).show();
        });
        localOptions=new LinearLayout(this);localOptions.setOrientation(LinearLayout.VERTICAL);layout.addView(localOptions);
        TextView explanation=new TextView(this);explanation.setText("Les joueurs doivent rejoindre le même réseau local. Le point d’accès de ce téléphone est recommandé lorsqu’il est disponible. Les réponses restent sur ce téléphone, même si Internet reste actif.");localOptions.addView(explanation);
        networkState=new TextView(this);localOptions.addView(networkState);
        network=select(localOptions,"Réseau des joueurs","Choisir un réseau");
        refresh=new Button(this);refresh.setText("Actualiser les réseaux");localOptions.addView(refresh);refresh.setOnClickListener(v->{if(selectedNetworkKey==null)manualNetworkChoice=false;networkSignature="";refreshAddresses();});
        Button details=new Button(this);details.setText("Détails techniques du réseau");localOptions.addView(details);
        networkDetails=new TextView(this);networkDetails.setTextIsSelectable(true);networkDetails.setVisibility(android.view.View.GONE);localOptions.addView(networkDetails);
        details.setOnClickListener(v->networkDetails.setVisibility(networkDetails.getVisibility()==android.view.View.VISIBLE?android.view.View.GONE:android.view.View.VISIBLE));
        laboratory=new CheckBox(this);laboratory.setText("Mode laboratoire");layout.addView(laboratory);
        laboratory.setChecked("1".equals(param("laboratory"))||getPreferences(MODE_PRIVATE).getBoolean("laboratory",false));
        trialFields=new LinearLayout(this);trialFields.setOrientation(LinearLayout.VERTICAL);layout.addView(trialFields);
        trialLabel=new EditText(this);trialLabel.setHint("Nom de l’essai (facultatif)");trialFields.addView(trialLabel);
        trialScenario=new EditText(this);trialScenario.setHint("Scénario (facultatif)");trialFields.addView(trialScenario);
        trialNetwork=select(trialFields,"Réseau de l’essai","Non renseigné","Wi-Fi local du serveur","Autre réseau Wi-Fi","Réseau mobile","Point d’accès de l’animateur","Réseaux mixtes","Autre réseau");
        for(EditText field:new EditText[]{trialLabel,trialScenario}){field.setSingleLine(true);field.setFilters(new android.text.InputFilter[]{new android.text.InputFilter.LengthFilter(120)});}
        trialLabel.setText(param("label"));trialScenario.setText(param("scenario"));
        String declaredNetwork=param("network");
        if("Données mobiles (3G / 4G / 5G)".equals(declaredNetwork))declaredNetwork="Réseau mobile";
        for(int i=1;i<trialNetwork.getCount();i++)if(trialNetwork.getItemAtPosition(i).equals(declaredNetwork))trialNetwork.setSelection(i);
        laboratory.setOnCheckedChangeListener((button,checked)->{getPreferences(MODE_PRIVATE).edit().putBoolean("laboratory",checked).apply();trialFields.setVisibility(checked?android.view.View.VISIBLE:android.view.View.GONE);});
        trialFields.setVisibility(laboratory.isChecked()?android.view.View.VISIBLE:android.view.View.GONE);
        message=new TextView(this);message.setTextIsSelectable(true);layout.addView(message);
        launch=new Button(this);launch.setText("Continuer vers la création de partie");layout.addView(launch);launch.setOnClickListener(v->begin());
        Button diagnostic=new Button(this);diagnostic.setText("Diagnostic Android");layout.addView(diagnostic);diagnostic.setOnClickListener(v->startActivity(new Intent(this,MainActivity.class)));
        operation.setSelection(request!=null?0:getPreferences(MODE_PRIVATE).getInt("operation",1));
        android.widget.AdapterView.OnItemSelectedListener selection=new android.widget.AdapterView.OnItemSelectedListener(){public void onNothingSelected(android.widget.AdapterView<?> a){}public void onItemSelected(android.widget.AdapterView<?> a,android.view.View v,int p,long id){renderMode();}};
        operation.setOnItemSelectedListener(selection);mode.setOnItemSelectedListener(selection);quiz.setOnItemSelectedListener(selection);
        setContentView(scroll);refreshAddresses();renderMode();
    }
    private void renderMode(){
        boolean local=operation.getSelectedItemPosition()==0;
        localOptions.setVisibility(local?android.view.View.VISIBLE:android.view.View.GONE);
        launch.setText(local?"Préparer et créer la partie locale":"Créer la partie sur Internet");
        renderPreparation();
    }
    private String quizKey(){
        if(mode.getSelectedItemPosition()==1)return "classic";
        switch(quiz.getSelectedItemPosition()){
            case 1:return "music";
            case 2:return "music2";
            case 3:return "colleagues";
            case 4:return "metal";
            case 5:return "formats";
            default:return "classic";
        }
    }
    private void renderPreparation(){
        if(prepare==null||launch==null)return;
        boolean local=operation.getSelectedItemPosition()==0;QuizService.Preparation p=QuizService.preparation();
        String state=QuizService.hostingState();
        boolean transition="starting".equals(state)||"stopping".equals(state);
        boolean busy=waiting||p.busy||launchAfterPreparation||transition,matching=quizKey().equals(p.quiz);
        hostingState.setText("running".equals(state)?QuizService.secureRunning()?"Hébergement HTTPS de laboratoire actif sur ce téléphone":"Hébergement local actif sur ce téléphone":"starting".equals(state)?"Hébergement en cours de démarrage…":"stopping".equals(state)?"Hébergement en cours d’arrêt…":"failed".equals(state)?"Échec du démarrage · consulter le diagnostic Android":"Hébergement arrêté sur ce téléphone");
        resume.setEnabled(!busy);
        resumeHint.setText(local?(QuizService.hosting()?"Retrouver votre accès animateur local.":"Redémarrer l’hébergement et retrouver votre accès animateur local.")+" Utilisez le même navigateur et le même réseau qu’à la création. Aucune nouvelle partie n’est créée.":"Retrouver votre accès animateur sur le serveur Internet, dans le même navigateur. Aucune nouvelle partie n’est créée.");
        preparationPanel.setVisibility(local?android.view.View.VISIBLE:android.view.View.GONE);
        preparationState.setText(matching?(mode.getSelectedItemPosition()==1&&p.ready?"Buzzer prêt hors Internet · interface vérifiée.":(p.title.isEmpty()?"":p.title+"\n")+p.detail):"Préparation locale à vérifier sur ce téléphone.");
        preparationProgress.setVisibility(matching&&(p.busy||p.ready)?android.view.View.VISIBLE:android.view.View.GONE);
        preparationProgress.setIndeterminate(p.percent<0);if(p.percent>=0)preparationProgress.setProgress(p.percent);
        prepare.setEnabled(!busy);
        download.setVisibility(mode.getSelectedItemPosition()==0&&"classic".equals(quizKey())&&HostPreparation.hasSource(this)?android.view.View.VISIBLE:android.view.View.GONE);
        download.setEnabled(!busy&&!QuizService.hosting());
        stop.setVisibility(QuizService.hosting()?android.view.View.VISIBLE:android.view.View.GONE);stop.setEnabled(!busy);
        launch.setEnabled(!busy);operation.setEnabled(!busy);mode.setEnabled(!busy);
        quiz.setEnabled(!busy&&mode.getSelectedItemPosition()==0);network.setEnabled(!busy);refresh.setEnabled(!busy);
        laboratory.setEnabled(!busy);trialLabel.setEnabled(!busy);trialScenario.setEnabled(!busy);trialNetwork.setEnabled(!busy);
    }
    private String param(String key){return request==null?null:request.getQueryParameter(key);}
    private void refreshAddresses(){
        if(waiting)return;
        List<LocalNetworkSelection.Choice> found=new ArrayList<>();Set<String> wifi=new HashSet<>(),ethernet=new HashSet<>();
        String failure="";
        try{
            android.net.ConnectivityManager cm=getSystemService(android.net.ConnectivityManager.class);
            for(android.net.Network connected:cm.getAllNetworks()){
                android.net.NetworkCapabilities caps=cm.getNetworkCapabilities(connected);android.net.LinkProperties links=cm.getLinkProperties(connected);
                if(caps==null||links==null)continue;
                if(caps.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI))wifi.add(links.getInterfaceName());
                if(caps.hasTransport(android.net.NetworkCapabilities.TRANSPORT_ETHERNET))ethernet.add(links.getInterfaceName());
            }
        }catch(RuntimeException e){failure="Type du réseau connecté non accessible. ";}
        try{
            for(NetworkInterface nic:Collections.list(NetworkInterface.getNetworkInterfaces())){
                if(!nic.isUp()||nic.isLoopback()||nic.isPointToPoint())continue;
                String name=nic.getName();if(name.startsWith("rmnet")||name.startsWith("ccmni")||name.startsWith("tun")||name.startsWith("p2p"))continue;
                for(InetAddress ip:Collections.list(nic.getInetAddresses()))if(ip instanceof Inet4Address&&ip.isSiteLocalAddress()){
                    LocalNetworkSelection.Kind kind=hotspotInterfaces.contains(name)?LocalNetworkSelection.Kind.HOTSPOT:wifi.contains(name)?LocalNetworkSelection.Kind.WIFI:ethernet.contains(name)?LocalNetworkSelection.Kind.ETHERNET:LocalNetworkSelection.Kind.OTHER;
                    found.add(new LocalNetworkSelection.Choice(ip.getHostAddress(),name,kind));
                }
            }
        }catch(Exception e){failure+="Lecture des adresses incomplète. ";found.clear();}
        found.sort(java.util.Comparator.comparing(c->c.key()));
        String signature=failure+discoveryStatus;for(LocalNetworkSelection.Choice c:found)signature+="|"+c.key();
        if(signature.equals(networkSignature))return;networkSignature=signature;
        LocalNetworkSelection.Choice old=null;for(LocalNetworkSelection.Choice c:networks)if(c.key().equals(selectedNetworkKey))old=c;
        if(old!=null){
            boolean present=false;for(LocalNetworkSelection.Choice c:found)if(c.key().equals(old.key()))present=true;
            // Une adresse ou un point d’accès disparu exige un nouveau choix, sans repli silencieux.
            if(!present&&(manualNetworkChoice||old.kind==LocalNetworkSelection.Kind.HOTSPOT)){manualNetworkChoice=true;selectedNetworkKey=null;message.setText("Le réseau sélectionné n’est plus disponible. Choisissez un réseau ou actualisez.");}
        }
        networks=found;List<String> labels=new ArrayList<>();labels.add("Choisir un réseau");String technical=failure+discoveryStatus;
        for(int i=0;i<found.size();i++){
            LocalNetworkSelection.Choice c=found.get(i);int count=0;for(LocalNetworkSelection.Choice other:found)if(c.kind==other.kind)count++;
            String label=c.label()+(count>1?" · option "+(i+1):"");labels.add(label);technical+="\n"+label+" : "+c.address+" · "+c.iface;
        }
        networkDetails.setText(technical);
        int chosen=LocalNetworkSelection.choose(found,selectedNetworkKey,manualNetworkChoice);
        selectedNetworkKey=chosen==0?null:found.get(chosen-1).key();
        final int generation=++networkGeneration;
        network.setOnItemSelectedListener(null);
        network.setAdapter(new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,labels));
        network.setSelection(chosen);
        network.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){
            private int rendered=chosen;
            public void onNothingSelected(android.widget.AdapterView<?> a){}
            public void onItemSelected(android.widget.AdapterView<?> a,android.view.View v,int p,long id){
                if(generation!=networkGeneration||network.getSelectedItemPosition()!=p||rendered==p)return;
                rendered=p;manualNetworkChoice=true;selectedNetworkKey=p==0?null:networks.get(p-1).key();
                updateNetworkHint();
            }
        });
        updateNetworkHint();
    }
    private void updateNetworkHint(){
        LocalNetworkSelection.Choice selected=null;
        for(LocalNetworkSelection.Choice c:networks)if(c.key().equals(selectedNetworkKey))selected=c;
        networkState.setText(networks.isEmpty()?"Aucun réseau local disponible. Activez le Wi-Fi ou le point d’accès.":selected==null?"Choisissez le réseau des joueurs. Activez le point d’accès ou consultez les détails techniques si nécessaire.":selected.kind==LocalNetworkSelection.Kind.HOTSPOT?"Point d’accès détecté. Connectez les joueurs au point d’accès de ce téléphone.":selected.kind==LocalNetworkSelection.Kind.WIFI?"Réseau Wi-Fi connecté choisi. Connectez les joueurs au même réseau Wi-Fi.":"Les joueurs doivent pouvoir joindre le réseau choisi. Consultez les détails techniques si nécessaire.");
    }
    private void begin(){
        if(waiting||QuizService.preparation().busy||launchAfterPreparation)return;
        resuming=false;message.setText("");
        if(operation.getSelectedItemPosition()==1){
            try{openAnimator("https://jeu.ddns.net");getPreferences(MODE_PRIVATE).edit().putInt("operation",1).apply();}
            catch(Exception e){message.setText("Impossible d’ouvrir le navigateur. Installez ou activez un navigateur puis réessayez.");}
            return;
        }
        // Toujours relire les ressources avant création, même si une vérification antérieure était positive.
        launchAfterPreparation=true;QuizService.prepareLocal(this,quizKey(),false);renderPreparation();
    }
    private void resume(){
        if(waiting||QuizService.preparation().busy||launchAfterPreparation)return;
        resuming=true;message.setText("");
        if(operation.getSelectedItemPosition()==1){
            try{openResume("https://jeu.ddns.net");getPreferences(MODE_PRIVATE).edit().putInt("operation",1).apply();}
            catch(Exception e){message.setText("Impossible d’ouvrir le navigateur pour retrouver votre partie.");}
        }else{launchAfterPreparation=true;QuizService.prepareLocal(this,quizKey(),false);renderPreparation();}
    }
    private void startLocal(){
        QuizService.Preparation p=QuizService.preparation();
        if(!p.ready||!quizKey().equals(p.quiz)){message.setText("Préparez le quiz sélectionné avant de créer la partie.");return;}
        int index=network.getSelectedItemPosition();
        LocalNetworkSelection.Choice choice=index>0&&index<=networks.size()?networks.get(index-1):null;
        if(resuming)choice=LocalNetworkSelection.resume(networks,getPreferences(MODE_PRIVATE).getString("last-local-address",""),choice);
        if(choice==null){message.setText(resuming?"Le réseau de votre dernière partie n’est pas disponible ou aucun réseau n’est choisi. Reconnectez le réseau utilisé à sa création. Aucune nouvelle partie n’a été créée.":"Activez le point d’accès, actualisez et choisissez le réseau des joueurs.");return;}
        selectedAddress=choice.address;launchNetwork=choice;
        // Refuser une adresse devenue obsolète, sans choisir silencieusement le Wi-Fi amont.
        if(!networkStillAvailable(choice)){message.setText("Ce réseau n’est plus actif. Actualisez les réseaux.");return;}
        if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},20);return;}
        if(QuizService.secureRunning()){message.setText("Un hébergement HTTPS de laboratoire est actif. Touchez Arrêter l’hébergement avant de lancer le mode local.");return;}
        try{
            startForegroundService(new Intent(this,QuizService.class));getPreferences(MODE_PRIVATE).edit().putInt("operation",0).apply();waiting=true;renderMode();deadline=android.os.SystemClock.elapsedRealtime()+45000;
            message.setText(resuming?"Recherche de votre partie locale…":"Démarrage de l’hébergement local…");handler.post(awaitHost);
        }catch(Exception e){message.setText("Impossible de démarrer l’hébergement local. Revenez dans l’application et réessayez.");}
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==20){if(results.length>0&&results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED)startLocal();else message.setText("Autorisez les notifications de l’hôte dans les réglages Android, puis réessayez.");}
    }
    private void openAnimator(String origin){
        Uri.Builder url=Uri.parse(origin+"/animateur").buildUpon().appendQueryParameter("new","1")
            .appendQueryParameter("launch","1")
            .appendQueryParameter("mode",mode.getSelectedItemPosition()==1?"buzzer":"quiz")
            .appendQueryParameter("quiz",quizKey());
        url.appendQueryParameter("laboratory",laboratory.isChecked()?"1":"0");
        if(laboratory.isChecked())url.appendQueryParameter("label",trialLabel.getText().toString()).appendQueryParameter("scenario",trialScenario.getText().toString())
            .appendQueryParameter("network",trialNetwork.getSelectedItemPosition()==0?"":trialNetwork.getSelectedItem().toString());
        startActivity(new Intent(Intent.ACTION_VIEW,url.build()).addCategory(Intent.CATEGORY_BROWSABLE));
        rememberLocalOrigin(origin);
    }
    private void openResume(String origin){
        startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(origin+"/animateur?resume=1")).addCategory(Intent.CATEGORY_BROWSABLE));
        rememberLocalOrigin(origin);
    }
    private void rememberLocalOrigin(String origin){
        if(origin.startsWith("http://"))getPreferences(MODE_PRIVATE).edit().putString("last-local-address",Uri.parse(origin).getHost()).apply();
    }
    private boolean networkStillAvailable(LocalNetworkSelection.Choice choice){
        if(choice==null)return false;
        try{NetworkInterface active=NetworkInterface.getByInetAddress(InetAddress.getByName(choice.address));return active!=null&&active.isUp()&&choice.iface.equals(active.getName());}
        catch(Exception e){return false;}
    }
    @Override protected void onStart(){
        super.onStart();observing=true;final int generation=++discoveryGeneration;
        hotspotObserver=AndroidHotspotDiscovery.observe(this,names->{if(!observing||generation!=discoveryGeneration)return;hotspotInterfaces=names;discoveryStatus="Identification par l’API publique Android.";refreshAddresses();},reason->{if(!observing||generation!=discoveryGeneration)return;hotspotInterfaces=new HashSet<>();discoveryStatus=reason;refreshAddresses();});
    }
    @Override protected void onResume(){super.onResume();handler.post(networkRefresh);}
    @Override protected void onPause(){handler.removeCallbacks(networkRefresh);super.onPause();}
    @Override protected void onStop(){observing=false;++discoveryGeneration;if(hotspotObserver!=null)try{hotspotObserver.close();}catch(Exception ignored){}hotspotObserver=null;super.onStop();}
    @Override protected void onDestroy(){waiting=false;handler.removeCallbacks(awaitHost);super.onDestroy();}
}
