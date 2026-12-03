/**
 * Service Android hébergeant QuizHost et sa notification de premier plan.
 * Gère le cycle de démarrage/arrêt, sans règle métier.
 * Le premier plan ne garantit pas la survie à toutes les restrictions Android.
 */
package fr.kuikuiz.probe;

/** Le téléphone héberge le jeu ; aucun droit animateur n'est attribué au service. */
public final class QuizService extends android.app.Service {
    private static volatile String status="Maquette arrêtée.";
    // File commune aux instances successives : terminer l'ancien sandbox avant le suivant.
    private static final java.util.concurrent.ExecutorService lifecycle=java.util.concurrent.Executors.newSingleThreadExecutor(r->new Thread(r,"game-lifecycle"));
    private static volatile boolean hosting;
    private static volatile boolean localReady,secureRunning;
    private static volatile String hostingState="stopped";
    private static QuizHost activeHost; // Accès uniquement dans la file lifecycle.
    static boolean localReady(){return localReady;}
    static boolean secureRunning(){return secureRunning;}
    static boolean hosting(){return hosting;}
    static String hostingState(){return hostingState;}
    // Photographie immuable partagée avec l’écran ; aucun accès à la VM depuis le thread UI.
    static final class Preparation {
        final String quiz,title,detail;final int percent;final boolean busy,ready;
        Preparation(String quiz,String title,String detail,int percent,boolean busy,boolean ready){this.quiz=quiz;this.title=title;this.detail=detail;this.percent=percent;this.busy=busy;this.ready=ready;}
    }
    private static volatile Preparation preparation=new Preparation("","","Quiz à préparer sur ce téléphone.",0,false,false);
    static Preparation preparation(){return preparation;}
    static synchronized void prepareLocal(android.content.Context context,String quiz,boolean download){
        if(preparation.busy)return;
        if(download&&hosting){preparation=new Preparation(quiz,"","Arrêtez l’hébergement avant de télécharger une nouvelle copie.",0,false,false);return;}
        preparation=new Preparation(quiz,"",download?"Connexion au serveur…":"Vérification sur ce téléphone…",0,true,false);
        android.content.Context app=context.getApplicationContext();
        lifecycle.execute(()->{
            HostPreparation.Progress progress=(percent,message)->preparation=new Preparation(quiz,"",message,percent,true,false);
            try{
                if(download)HostPreparation.download(app,progress);
                org.json.JSONObject result=activeHost==null?HostPreparation.inspect(app,quiz,progress):activeHost.inspectPackage(quiz,progress);
                preparation=new Preparation(quiz,result.getString("title"),"Prêt hors Internet · "+result.getInt("count")+" questions · "+result.getString("source"),100,false,true);
                write("Préparation locale vérifiée : "+result.getString("title"));
            }catch(Exception e){
                preparation=new Preparation(quiz,"",download?"Téléchargement non terminé. L’ancienne copie est conservée ; vérifiez-la ou réessayez.":"Préparation non vérifiée. Réessayez ou consultez le diagnostic Android.",0,false,false);
                write("Préparation locale non terminée : "+e.getClass().getSimpleName());
            }
        });
    }
    private QuizHost host;
    private boolean started;
    private boolean secure;
    private volatile boolean stopping;
    static synchronized void write(String message){android.util.Log.i("KuikuizGame",message);if(status.length()>12000)status="";status+="\n"+message;}
    static String status(){return status;}
    static void preparePackage(android.content.Context context){
        prepareLocal(context,"classic",true);
    }
    @Override public android.os.IBinder onBind(android.content.Intent intent){return null;}
    @Override public int onStartCommand(android.content.Intent intent,int flags,int id){
        if(intent!=null&&"STOP".equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
        boolean requested=intent!=null&&intent.getBooleanExtra("secure",false);
        if(started){if(requested!=secure)write("Arrêter la maquette avant de changer de mode HTTP/HTTPS.");return START_NOT_STICKY;}
        secure=requested;hosting=true;secureRunning=secure;localReady=false;hostingState="starting";
        android.app.NotificationManager manager=getSystemService(android.app.NotificationManager.class);
        manager.createNotificationChannel(new android.app.NotificationChannel("game","Maquette Kuikuiz",android.app.NotificationManager.IMPORTANCE_LOW));
        android.app.PendingIntent open=android.app.PendingIntent.getActivity(this,2,new android.content.Intent(this,HostingActivity.class),android.app.PendingIntent.FLAG_IMMUTABLE|android.app.PendingIntent.FLAG_UPDATE_CURRENT);
        android.app.PendingIntent stop=android.app.PendingIntent.getService(this,3,new android.content.Intent(this,QuizService.class).setAction("STOP"),android.app.PendingIntent.FLAG_IMMUTABLE);
        android.app.Notification notification=new android.app.Notification.Builder(this,"game").setSmallIcon(android.R.drawable.stat_notify_sync)
            .setContentTitle("Kuikuiz — hébergement actif").setContentText(secure?"HTTPS/WSS de laboratoire":"Parties hébergées sur ce téléphone · ouvrir Kuikuiz")
            .setContentIntent(open).setOngoing(true).addAction(new android.app.Notification.Action.Builder(null,"Arrêter",stop).build()).build();
        if(android.os.Build.VERSION.SDK_INT>=29)startForeground(2,notification,android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE);else startForeground(2,notification);
        if(!started){started=true;lifecycle.execute(()->{if(stopping)return;host=new QuizHost(this,secure);
            try{host.start();activeHost=host;if(!stopping){localReady=!secure;hostingState="running";}}catch(Exception e){localReady=false;hostingState="failed";write("Démarrage impossible : "+e.getClass().getSimpleName()+" / "+e.getMessage());host.close();host=null;activeHost=null;new android.os.Handler(getMainLooper()).post(()->stopSelf());}
        });}
        return START_NOT_STICKY;
    }
    @Override public void onDestroy(){stopping=true;localReady=false;if(!"failed".equals(hostingState))hostingState="stopping";lifecycle.execute(()->{if(host!=null){host.close();host=null;}activeHost=null;hosting=false;secureRunning=false;if(!"failed".equals(hostingState))hostingState="stopped";write("Maquette arrêtée.");});stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}
}
