/** Envoi HTTPS natif des collectes ; configuration privée, aucune clé exposée au web. */
package fr.kuikuiz.probe;

import android.content.Context;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

final class RemoteCollectionArchive {
    static final class Rejected extends IOException {
        final int status;
        Rejected(int status){this.status=status;}
    }

    private static JSONObject config(Context context) throws Exception {
        File file=new File(context.getFilesDir(),"collection-upload.json");
        try(InputStream input=new FileInputStream(file)){
            JSONObject config=new JSONObject(new String(read(input,2048),StandardCharsets.UTF_8));
            if(!config.getString("key").matches("[a-f0-9]{64}"))throw new IOException("Invalid configuration");
            return config;
        }
    }
    static boolean available(Context context){try{config(context);return true;}catch(Exception e){return false;}}
    static byte[] read(InputStream input,int limit) throws Exception {
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[4096];int count;
        while((count=input.read(buffer))!=-1){if(out.size()+count>limit)throw new IOException("Size limit");out.write(buffer,0,count);}
        return out.toByteArray();
    }
    static JSONObject send(Context context,JSONObject collection) throws Exception {
        JSONObject config=config(context);byte[] bytes=collection.toString().getBytes(StandardCharsets.UTF_8);
        if(bytes.length>5*1024*1024)throw new IOException("Size limit");
        // Destination bornée à notre serveur d’essai ; confiance TLS système, aucun contournement.
        HttpsURLConnection connection=(HttpsURLConnection)new URL("https://jeu.ddns.net/api/collections/import").openConnection();
        try{
            connection.setInstanceFollowRedirects(false);connection.setConnectTimeout(5000);connection.setReadTimeout(15000);
            connection.setRequestMethod("POST");connection.setRequestProperty("Content-Type","application/json");
            connection.setRequestProperty("Authorization","Bearer "+config.getString("key"));
            connection.setFixedLengthStreamingMode(bytes.length);connection.setDoOutput(true);
            try(OutputStream output=connection.getOutputStream()){output.write(bytes);}
            int status=connection.getResponseCode();
            if(status!=201)throw new Rejected(status);
            JSONObject receipt;try(InputStream input=connection.getInputStream()){receipt=new JSONObject(new String(read(input,4096),StandardCharsets.UTF_8));}
            if(!receipt.getString("name").matches("collection-[a-f0-9]{24}\\.json")||receipt.getInt("received")<0||receipt.getInt("total")>30||receipt.getInt("received")>receipt.getInt("total"))throw new IOException("Invalid receipt");
            return receipt;
        }finally{connection.disconnect();}
    }
}
