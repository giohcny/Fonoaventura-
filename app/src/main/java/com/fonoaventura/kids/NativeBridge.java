package com.fonoaventura.kids;

import android.app.Activity;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import java.io.OutputStream;
import java.util.Locale;

/** Funciones que el WebView de Android no trae: voz sintética y guardar archivos. */
public class NativeBridge {
    private final Activity activity;
    private final TextToSpeech tts;
    private volatile boolean ready;

    NativeBridge(Activity activity, WebView web) {
        this.activity = activity;
        this.tts = new TextToSpeech(activity, status -> ready = status == TextToSpeech.SUCCESS);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onError(String id) { }
            @Override public void onDone(String id) {
                web.post(() -> web.evaluateJavascript("window.__ttsDone&&window.__ttsDone('" + Integer.parseInt(id) + "')", null));
            }
        });
    }

    @JavascriptInterface
    public void speak(String text, float rate, float pitch, String id) {
        if (!ready) return;
        tts.setLanguage(new Locale("es", "ES"));
        tts.setSpeechRate(rate);
        tts.setPitch(pitch);
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);
    }

    @JavascriptInterface
    public void stop() {
        if (ready) tts.stop();
    }

    @JavascriptInterface
    public void saveFile(String name, String mime, String base64) {
        String message;
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, name.replaceAll("[^\\w.\\-ñ]", "_"));
            values.put(MediaStore.Downloads.MIME_TYPE, mime.split(";")[0]);
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/FonoAventura");
            Uri uri = activity.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            try (OutputStream out = activity.getContentResolver().openOutputStream(uri)) {
                out.write(Base64.decode(base64, Base64.DEFAULT));
            }
            message = "Guardado en Descargas/FonoAventura";
        } catch (Exception e) {
            message = "No se pudo guardar el archivo";
        }
        String shown = message;
        activity.runOnUiThread(() -> Toast.makeText(activity, shown, Toast.LENGTH_SHORT).show());
    }

    void shutdown() {
        tts.shutdown();
    }
}
