package com.vidhilikhit

import android.app.Activity
import android.content.Intent
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.auth.api.signin.GoogleSignInStatusCodes
import com.google.android.gms.common.api.ApiException

class GoogleAuthModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "GoogleAuthModule"

    companion object {
        private const val REQ_GOOGLE_SIGN_IN = 9202
    }

    private var pendingPromise: Promise? = null

    private val activityEventListener = object : BaseActivityEventListener() {
        override fun onActivityResult(
            activity: Activity,
            requestCode: Int,
            resultCode: Int,
            data: Intent?
        ) {
            if (requestCode != REQ_GOOGLE_SIGN_IN) return
            val promise = pendingPromise ?: return
            pendingPromise = null

            try {
                val task = GoogleSignIn.getSignedInAccountFromIntent(data)
                val account = task.getResult(ApiException::class.java)
                val idToken = account?.idToken
                if (idToken.isNullOrBlank()) {
                    promise.reject(
                        "E_NO_ID_TOKEN",
                        "Google Sign-In succeeded but did not return an ID token. Verify Web Client ID configuration."
                    )
                    return
                }

                val result = Arguments.createMap().apply {
                    putString("idToken", idToken)
                    putString("email", account.email ?: "")
                    putString("name", account.displayName ?: "")
                    putString("providerId", account.id ?: "")
                }
                promise.resolve(result)
            } catch (e: ApiException) {
                when (e.statusCode) {
                    GoogleSignInStatusCodes.SIGN_IN_CANCELLED, 12501 -> {
                        promise.reject("E_CANCELLED", "Google sign-in was cancelled")
                    }
                    GoogleSignInStatusCodes.DEVELOPER_ERROR, 10 -> {
                        promise.reject(
                            "E_DEVELOPER_ERROR",
                            "Google Sign-In configuration error (code 10). Register Android OAuth client for package com.vidhilikhit with your app SHA-1 in Google Cloud Console."
                        )
                    }
                    else -> {
                        promise.reject(
                            "E_GOOGLE_SIGN_IN",
                            "Google Sign-In failed (code ${e.statusCode}): ${e.message ?: "Unknown error"}",
                            e
                        )
                    }
                }
            } catch (e: Exception) {
                promise.reject("E_GOOGLE_SIGN_IN", e.message ?: "Google Sign-In failed", e)
            }
        }
    }

    init {
        reactContext.addActivityEventListener(activityEventListener)
    }

    @ReactMethod
    fun signIn(webClientId: String, promise: Promise) {
        val activity = reactContext.currentActivity
        if (activity == null) {
            promise.reject("E_NO_ACTIVITY", "Active screen unavailable")
            return
        }
        if (pendingPromise != null) {
            promise.reject("E_IN_PROGRESS", "Google Sign-In already in progress")
            return
        }
        if (webClientId.isBlank()) {
            promise.reject("E_MISSING_CLIENT_ID", "Google Web Client ID is required")
            return
        }

        try {
            pendingPromise = promise
            val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(webClientId.trim())
                .requestEmail()
                .requestProfile()
                .build()
            val client = GoogleSignIn.getClient(activity, gso)
            // Sign out cached local selection so the account chooser displays consistently
            client.signOut().addOnCompleteListener {
                try {
                    activity.startActivityForResult(client.signInIntent, REQ_GOOGLE_SIGN_IN)
                } catch (err: Exception) {
                    if (pendingPromise === promise) {
                        pendingPromise = null
                        promise.reject("E_GOOGLE_INTENT", err.message ?: "Unable to launch Google Sign-In", err)
                    }
                }
            }
        } catch (e: Exception) {
            pendingPromise = null
            promise.reject("E_GOOGLE_SIGN_IN", e.message ?: "Unable to initialize Google Sign-In", e)
        }
    }
}
