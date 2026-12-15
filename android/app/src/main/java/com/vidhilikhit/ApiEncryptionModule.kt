package com.vidhilikhit

import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.security.KeyFactory
import java.security.PublicKey
import java.security.SecureRandom
import java.security.spec.MGF1ParameterSpec
import java.security.spec.X509EncodedKeySpec
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.OAEPParameterSpec
import javax.crypto.spec.PSource
import javax.crypto.spec.SecretKeySpec

internal object ApiEncryptionCrypto {
    private const val AES_KEY_SIZE_BYTES = 32
    private const val GCM_IV_SIZE_BYTES = 12
    private const val GCM_TAG_SIZE_BITS = 128
    private const val GCM_TAG_SIZE_BYTES = 16

    private val secureRandom = SecureRandom()

    data class EncryptedRequestPayload(
        val encryptedKey: String,
        val aesKeyBase64: String,
        val iv: String? = null,
        val ciphertext: String? = null,
        val tag: String? = null
    )

    fun parseRsaPublicKey(
        pem: String,
        decodeBase64: (String) -> ByteArray
    ): PublicKey {
        val stripped = pem
            .replace("-----BEGIN PUBLIC KEY-----", "")
            .replace("-----END PUBLIC KEY-----", "")
            .replace("-----[^-]+-----".toRegex(), "")
            .replace("\\s+".toRegex(), "")
        val derBytes = decodeBase64(stripped)
        return KeyFactory.getInstance("RSA").generatePublic(X509EncodedKeySpec(derBytes))
    }

    fun prepareEncryptedRequest(
        publicKeyPem: String,
        plaintextJson: String?,
        encodeBase64: (ByteArray) -> String,
        decodeBase64: (String) -> ByteArray
    ): EncryptedRequestPayload {
        val publicKey = parseRsaPublicKey(publicKeyPem, decodeBase64)

        val rawAesKey = ByteArray(AES_KEY_SIZE_BYTES)
        secureRandom.nextBytes(rawAesKey)

        // WebCrypto / Node crypto RSA-OAEP with SHA-256 uses SHA-256 for both digest and MGF1.
        val oaepSpec = OAEPParameterSpec(
            "SHA-256",
            "MGF1",
            MGF1ParameterSpec.SHA256,
            PSource.PSpecified.DEFAULT
        )
        val rsaCipher = try {
            Cipher.getInstance("RSA/ECB/OAEPPadding").apply {
                init(Cipher.ENCRYPT_MODE, publicKey, oaepSpec)
            }
        } catch (_: Exception) {
            Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding").apply {
                init(Cipher.ENCRYPT_MODE, publicKey, oaepSpec)
            }
        }
        val wrappedKeyBytes = rsaCipher.doFinal(rawAesKey)

        val encryptedKey = encodeBase64(wrappedKeyBytes)
        val aesKeyBase64 = encodeBase64(rawAesKey)

        if (plaintextJson == null) {
            return EncryptedRequestPayload(
                encryptedKey = encryptedKey,
                aesKeyBase64 = aesKeyBase64
            )
        }

        val iv = ByteArray(GCM_IV_SIZE_BYTES)
        secureRandom.nextBytes(iv)

        val gcmCipher = Cipher.getInstance("AES/GCM/NoPadding")
        gcmCipher.init(
            Cipher.ENCRYPT_MODE,
            SecretKeySpec(rawAesKey, "AES"),
            GCMParameterSpec(GCM_TAG_SIZE_BITS, iv)
        )
        val encryptedWithTag = gcmCipher.doFinal(plaintextJson.toByteArray(Charsets.UTF_8))
        if (encryptedWithTag.size < GCM_TAG_SIZE_BYTES) {
            throw IllegalStateException("AES-GCM output shorter than 16-byte authentication tag")
        }

        val splitIndex = encryptedWithTag.size - GCM_TAG_SIZE_BYTES
        val ciphertext = encryptedWithTag.copyOfRange(0, splitIndex)
        val tag = encryptedWithTag.copyOfRange(splitIndex, encryptedWithTag.size)

        return EncryptedRequestPayload(
            encryptedKey = encryptedKey,
            aesKeyBase64 = aesKeyBase64,
            iv = encodeBase64(iv),
            ciphertext = encodeBase64(ciphertext),
            tag = encodeBase64(tag)
        )
    }

    fun decryptEnvelope(
        aesKeyBase64: String,
        ivBase64: String,
        ciphertextBase64: String,
        tagBase64: String,
        decodeBase64: (String) -> ByteArray
    ): String {
        val rawAesKey = decodeBase64(aesKeyBase64)
        val iv = decodeBase64(ivBase64)
        val ciphertext = decodeBase64(ciphertextBase64)
        val tag = decodeBase64(tagBase64)

        val combined = ByteArray(ciphertext.size + tag.size)
        System.arraycopy(ciphertext, 0, combined, 0, ciphertext.size)
        System.arraycopy(tag, 0, combined, ciphertext.size, tag.size)

        val gcmCipher = Cipher.getInstance("AES/GCM/NoPadding")
        gcmCipher.init(
            Cipher.DECRYPT_MODE,
            SecretKeySpec(rawAesKey, "AES"),
            GCMParameterSpec(GCM_TAG_SIZE_BITS, iv)
        )
        val plaintextBytes = gcmCipher.doFinal(combined)
        return String(plaintextBytes, Charsets.UTF_8)
    }
}

class ApiEncryptionModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "ApiEncryptionModule"

    private val encodeB64: (ByteArray) -> String = { bytes ->
        Base64.encodeToString(bytes, Base64.NO_WRAP)
    }

    private val decodeB64: (String) -> ByteArray = { value ->
        Base64.decode(value, Base64.DEFAULT)
    }

    @ReactMethod
    fun prepareEncryptedRequest(publicKeyPem: String, plaintextJson: String?, promise: Promise) {
        try {
            val payload = ApiEncryptionCrypto.prepareEncryptedRequest(
                publicKeyPem = publicKeyPem,
                plaintextJson = plaintextJson,
                encodeBase64 = encodeB64,
                decodeBase64 = decodeB64
            )
            val result = Arguments.createMap().apply {
                putString("encryptedKey", payload.encryptedKey)
                putString("aesKeyBase64", payload.aesKeyBase64)
                if (payload.iv != null && payload.ciphertext != null && payload.tag != null) {
                    val envelope = Arguments.createMap().apply {
                        putString("iv", payload.iv)
                        putString("ciphertext", payload.ciphertext)
                        putString("tag", payload.tag)
                    }
                    putMap("envelope", envelope)
                }
            }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("E_ENCRYPT_REQUEST", e.message ?: "Failed to encrypt API request", e)
        }
    }

    @ReactMethod
    fun decryptResponseEnvelope(
        aesKeyBase64: String,
        ivBase64: String,
        ciphertextBase64: String,
        tagBase64: String,
        promise: Promise
    ) {
        try {
            val plaintext = ApiEncryptionCrypto.decryptEnvelope(
                aesKeyBase64 = aesKeyBase64,
                ivBase64 = ivBase64,
                ciphertextBase64 = ciphertextBase64,
                tagBase64 = tagBase64,
                decodeBase64 = decodeB64
            )
            promise.resolve(plaintext)
        } catch (e: Exception) {
            promise.reject("E_DECRYPT_RESPONSE", e.message ?: "Failed to decrypt API response", e)
        }
    }
}
