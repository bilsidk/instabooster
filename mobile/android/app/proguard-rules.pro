# ProGuard / R8 rules for the release build.
#
# These matter twice over. Minification shrinks and obfuscates, which raises the
# cost of reverse-engineering the APK -- but it also BREAKS React Native if the
# wrong things are stripped, and it breaks them ONLY in release, where you will
# not notice until users do. Every -keep below is load-bearing.

# ─── React Native core ───────────────────────────────────────────────────────
# The bridge resolves these reflectively by name, so obfuscation makes them
# unfindable at runtime.
-keep,includedescriptorclasses class com.facebook.react.bridge.** { *; }
-keep,includedescriptorclasses class com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.react.bridge.CatalystInstanceImpl { *; }
-keep class com.facebook.react.bridge.ReadableType { *; }
-keep class com.facebook.jni.** { *; }
-keepclassmembers class * { @com.facebook.react.uimanager.annotations.ReactProp <methods>; }
-keepclassmembers class * { @com.facebook.react.bridge.ReactMethod <methods>; }
-keepclassmembers class * { @com.facebook.proguard.annotations.DoNotStrip *; }
-keep @com.facebook.proguard.annotations.DoNotStrip class *
-dontwarn com.facebook.react.**

# ─── Hermes ──────────────────────────────────────────────────────────────────
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# ─── Native modules loaded by name ───────────────────────────────────────────
-keep class com.instabooster.** { *; }
-keep class com.reactnativecommunity.** { *; }
-keep public class com.horcrux.svg.** { *; }

# ─── WebView: the verification surface ───────────────────────────────────────
# The injected script talks to the app through the JS interface. If these are
# obfuscated the bridge silently stops delivering messages -- and a receipt that
# never arrives looks exactly like a user who did nothing, so this failure would
# be invisible and would cost honest users their coins.
-keep class com.reactnativecommunity.webview.** { *; }
-keepclassmembers class * extends android.webkit.WebChromeClient { public *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }

# ─── OkHttp / networking ─────────────────────────────────────────────────────
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
-keepnames class okhttp3.internal.publicsuffix.PublicSuffixDatabase

# ─── AndroidX / Kotlin ───────────────────────────────────────────────────────
-keep class androidx.lifecycle.** { *; }
-dontwarn kotlin.**
-dontwarn kotlinx.**

# ─── Strip logging from release ──────────────────────────────────────────────
# The [WV-RAW] dev logging prints intercepted URLs. __DEV__ already excludes it
# from release bundles, but this removes android.util.Log at the bytecode level
# too -- defence in depth against anything that leaks a user's browsing to logcat,
# where any other app with READ_LOGS could read it.
-assumenosideeffects class android.util.Log {
    public static *** d(...);
    public static *** v(...);
    public static *** i(...);
}

# ─── Keep line numbers for crash reports ─────────────────────────────────────
# Obfuscated stack traces are unreadable. Keeping the table costs nothing and
# makes a production crash diagnosable.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
