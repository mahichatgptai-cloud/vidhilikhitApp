# Vidhilikhit — Advanced Matchmaking Report Backend API Specification

> **Document Version**: `1.0.0`  
> **Target Audience**: Backend Engineering Team (Calculation Engine, Rule Engine, Knowledge/AI RAG Service, PDF Worker)  
> **Base URL**: `https://vidhilikhit.net/api/v1` (Staging/EC2: `http://ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com/api/v1`)  
> **Web URL & Official Contact**: `www.vidhilikhit.net` | `official@vidhilikhit.net`

---

## 1. Backward-Compatibility & Non-Breaking Policy (CRITICAL)

> [!IMPORTANT]
> **DO NOT MODIFY OR BREAK EXISTING MATCHMAKING OR REPORT APIs.**  
> All previously integrated endpoints are actively used by the mobile application and must remain **100% unchanged** in route path, HTTP method, request validation, and response schema.

### Existing APIs — Keep Intact (DO NOT CHANGE)

| Flow | Method & Endpoint | Frontend Reference | Status |
| :--- | :--- | :--- | :--- |
| 5.1 Compatibility & 36 Gunas | `POST /api/v1/matchmaking/calculate` | `src/api/endpoints/matchmakingEndpoints.js` | **LOCKED (Do not modify)** |
| 5.2 Matchmaking Detailed Breakdown | `GET /api/v1/matchmaking/:matchId/details` | `src/api/endpoints/matchmakingEndpoints.js` | **LOCKED (Do not modify)** |
| 7.1 Report Catalog | `GET /api/v1/reports/catalog` | `src/api/endpoints/reportEndpoints.js` | **LOCKED (Do not modify)** |
| 7.2 Generate Specialized Report | `POST /api/v1/reports/generate` | `src/api/endpoints/reportEndpoints.js` | **LOCKED (Do not modify)** |
| 7.3 Check Specialized Report Status | `GET /api/v1/reports/status/:reportJobId` | `src/api/endpoints/reportEndpoints.js` | **LOCKED (Do not modify)** |
| 10.1 Full Kundali PDF Generate | `POST /api/v1/kundali/report/generate` | `src/api/endpoints/kundaliEndpoints.js` | **LOCKED (Do not modify)** |
| 10.2 Full Kundali PDF Status | `GET /api/v1/kundali/report/:reportId/status` | `src/api/endpoints/kundaliEndpoints.js` | **LOCKED (Do not modify)** |

All new endpoints for the **26-Section Advanced Matchmaking Report** are introduced under a **new namespace**:  
`/api/v1/matchmaking/report/...`

---

## 2. Standard Request Headers, Localization & Envelopes

### Required Headers
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer <access_token>
Accept-Language: <lang_code>
```

### Query Parameter & Multi-Language Support
All report endpoints MUST support `?lang=<code>` (or fallback to `Accept-Language` header) across all supported application languages (12+ regional Indian languages + English/Urdu):
`en`, `mr`, `hi`, `gu`, `bn`, `ta`, `te`, `kn`, `ml`, `pa`, `or`, `as`, `ur`.

> Astronomical identifiers (`signNumber`, canonical `kootaId`, `verdictCategory`, `engineVersion`) stay consistent across languages while all display names, astrological rules, explanations, remedies, disclaimers, and PDF labels must be returned in the requested language.

### Standard Success Envelope
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "timestamp": "2026-11-29T07:36:00.000Z"
}
```

### Standard Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "MATCHMAKING_REPORT_VALIDATION_ERROR",
    "message": "Birth details for Person A and Person B are required.",
    "details": [
      { "field": "person2.dob", "issue": "Must be a valid YYYY-MM-DD date" }
    ]
  },
  "timestamp": "2026-11-29T07:36:00.000Z"
}
```

---

## 3. Architecture & Critical Implementation Requirements (Backend Rules)

The backend MUST enforce these 14 mandatory architecture rules across all new matchmaking report endpoints:

1. **Deterministic Calculation Engine Only**: All planetary positions, D1/D9 charts, Ashtakoota scores, Dasha timelines, Transits, and Doshas MUST be computed by the existing Deterministic Astrology Calculation Engine.
2. **AI Never Calculates**: AI/LLM services MUST NOT compute planetary longitudes, Ashtakoota points, Dasha dates, or Dosha status. AI only generates natural-language explanations grounded strictly in pre-computed deterministic JSON, Rule Engine results, and Knowledge Engine texts.
3. **Verified Ashtakoota Rules**: Use verified classical Ashtakoota rules (Varna 1, Vashya 2, Tara 3, Yoni 4, Graha Maitri 5, Gana 6, Bhakoot 7, Nadi 8 = 36 max).
4. **Independent Kundali Computation First**: Always compute Person A (`personA` / Groom / वर) and Person B (`personB` / Bride / वधू) Kundalis independently before running comparative compatibility checks.
5. **Dual-Chart Requirement (D1 + D9)**: Both Lagna (D1) and Navamsha (D9) charts MUST be evaluated and exposed in the response.
6. **Mandatory Exceptions & Cancellation Rules**: Apply all classical cancellation/exception rules (*Parihar / Apavaad*) for Nadi Dosha, Bhakoot Dosha, and Mangal/Kuja Dosha.
7. **No Name-Only or Partial Dosha Declaration**: Never declare Doshas solely from *Naam-Rashi* or incomplete birth details without explicitly flagging incomplete inputs.
8. **Birth Time Accuracy Transparency**: When `tobChoice` is `"approximate"` or `"unknown"` for either partner, `birthTimeAccuracy` warnings MUST state which astrological elements (e.g., Lagna, D9 Navamsha, Bhava cusps, Sub-period precision) have reduced certainty.
9. **Rule & Planetary Evidence Citations**: Every conclusion, dosha, or yoga MUST expose the underlying `planetaryPlacement` and `classicalRuleApplied`.
10. **Strict RAG Grounding**: AI narrative fields consume only verified engine calculations + Rule Engine flags + Knowledge Base scriptures.
11. **Multi-Language Coverage**: All human-readable report content must support all supported regional & English languages cleanly.
12. **No Fearmongering / Fatalistic Claims**: Never output predictions claiming guaranteed divorce, death, widowhood, medical infertility, or certain marital failure.
13. **Reuse Existing Engines**: Do NOT duplicate or rebuild existing Calculation Engine, Knowledge Engine, or Rule Engine services—orchestrate and compose them into these new report DTOs.
14. **Existing Platform Integration**: Host routes within the existing Vidhilikhit Node/Express API gateway and authentication middleware.

---

## 4. New API Endpoints Summary

| # | Method & Endpoint | Purpose |
| :--- | :--- | :--- |
| 1 | `POST /api/v1/matchmaking/report/generate` | Validates couple birth inputs, optionally links existing `matchId`/`profileId`, computes or queues full 26-section matchmaking report & optional PDF generation. |
| 2 | `GET /api/v1/matchmaking/report/:reportId` | Returns the complete 26-section Advanced Matchmaking Report JSON payload (supports `?sections=` filtering & `?lang=`). |
| 3 | `GET /api/v1/matchmaking/report/:reportId/kundali-comparison` | Lightweight modular endpoint returning Sections 1, 2, 8, 9, 10 (Couple Details, Individual D1/D9 Kundalis, 7th House, Navamsha, Venus & Jupiter). |
| 4 | `GET /api/v1/matchmaking/report/:reportId/ashtakoota-doshas` | Modular endpoint returning Sections 3, 4, 5, 6, 7, 20 (36-Guna table, Detailed 8-Koota analysis, Mangal, Nadi, Bhakoot, Other Doshas & Yogas). |
| 5 | `GET /api/v1/matchmaking/report/:reportId/life-compatibility` | Modular endpoint returning Sections 11–19 (Emotional/Mental, Love, Physical, Financial, Career, Family, Progeny, Dasha, Transits). |
| 6 | `GET /api/v1/matchmaking/report/:reportId/verdict-references` | Modular endpoint returning Sections 21–26 (11-Dimension Scores, Strengths, Challenges, Remedies, Final Verdict, Technical References). |
| 7 | `GET /api/v1/matchmaking/report/:reportId/pdf/status` | Polls async PDF generation status and returns localized PDF CDN URL. |
| 8 | `GET /api/v1/matchmaking/report/:reportId/pdf/download` | Streams or redirects to the generated localized Advanced Matchmaking PDF file. |
| 9 | `GET /api/v1/matchmaking/reports` | Lists previously generated Advanced Matchmaking Reports for the authenticated user (`?profileId=` optional). |

---

## 5. Endpoint Specifications & Sample Payloads

### 5.1 Generate Advanced Matchmaking Report
- **Method & Route**: `POST /api/v1/matchmaking/report/generate`
- **Description**: Computes (or initiates) the complete 26-section Advanced Matchmaking Report using the Deterministic Astrology Calculation Engine, Rule Engine, and Knowledge Base. Optionally triggers async PDF rendering.
- **Request Body**:
```json
{
  "matchId": "match_83921",
  "profileId": "prof_01",
  "language": "mr",
  "chartStyle": "north_indian",
  "ayanamsa": "LAHIRI",
  "nodeCalculationMode": "MEAN",
  "includePdf": true,
  "includeSections": "all",
  "personA": {
    "role": "groom",
    "fullName": "Aarav Rajesh Kulkarni",
    "gender": "male",
    "dob": "1995-03-15",
    "tob": "10:30",
    "tobChoice": "exact",
    "pob": "Pune, Maharashtra, India",
    "latitude": 18.5204,
    "longitude": 73.8567,
    "timeZone": "Asia/Kolkata"
  },
  "personB": {
    "role": "bride",
    "fullName": "Ananya Vivek Deshmukh",
    "gender": "female",
    "dob": "1997-08-22",
    "tob": "14:15",
    "tobChoice": "approximate",
    "pob": "Mumbai, Maharashtra, India",
    "latitude": 19.0760,
    "longitude": 72.8777,
    "timeZone": "Asia/Kolkata"
  }
}
```
- **Request Field Notes**:
  - `matchId`: Optional. If omitted, backend assigns a new `matchId` alongside `reportId`.
  - `personA` / `personB`: Also accept `person1` / `person2` aliases for developer convenience, normalizing internally into `personA` (Groom / वर) and `personB` (Bride / वधू).
  - `tobChoice`: `"exact"` | `"approximate"` | `"unknown"`. Required for Section 1 verification & Section 26 birth-time accuracy disclosure.
  - `includeSections`: `"all"` or array of section keys (e.g., `["couplePersonalDetails", "ashtakootaGunaMilan"]`).

- **Response (`201 Created` when ready synchronously, or `202 Accepted` with `pdfJob` processing)**:
```json
{
  "success": true,
  "message": "Advanced matchmaking report generated successfully",
  "data": {
    "reportId": "mm_rep_20261129_9041",
    "matchId": "match_83921",
    "language": "mr",
    "status": "ready",
    "dataEndpoint": "/api/v1/matchmaking/report/mm_rep_20261129_9041",
    "pdfJob": {
      "jobId": "mm_pdf_77102",
      "status": "processing",
      "estimatedTimeSeconds": 6,
      "statusEndpoint": "/api/v1/matchmaking/report/mm_rep_20261129_9041/pdf/status"
    },
    "generatedAt": "2026-11-29T07:36:10.000Z"
  },
  "timestamp": "2026-11-29T07:36:10.000Z"
}
```

---

### 5.2 Get Complete 26-Section Matchmaking Report
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId`
- **Query Parameters**:
  - `lang`: Optional language code (`en`, `mr`, `hi`, `gu`, `bn`, `ta`, `te`, `kn`, `ml`, `pa`, `or`, `as`, `ur`). Overrides default language.
  - `sections`: Optional comma-separated list of top-level keys under `data.sections` (defaults to `all`).

- **Complete Sample Response (`200 OK`) — Covering All 26 Required Report Sections**:
```json
{
  "success": true,
  "message": "Advanced matchmaking report retrieved successfully",
  "data": {
    "reportId": "mm_rep_20261129_9041",
    "matchId": "match_83921",
    "language": "en",
    "generatedAt": "2026-11-29T07:36:10.000Z",
    "sections": {
      "1_couplePersonalDetails": {
        "personA": {
          "role": "Groom",
          "fullName": "Aarav Rajesh Kulkarni",
          "dob": "1995-03-15",
          "dobFormatted": "15 Mar 1995",
          "tob": "10:30:00",
          "tobFormatted": "10:30 AM",
          "tobChoice": "exact",
          "pob": "Pune, Maharashtra, India",
          "latitude": 18.5204,
          "longitude": 73.8567,
          "timezone": "Asia/Kolkata (UTC+05:30)",
          "independentlyVerified": true
        },
        "personB": {
          "role": "Bride",
          "fullName": "Ananya Vivek Deshmukh",
          "dob": "1997-08-22",
          "dobFormatted": "22 Aug 1997",
          "tob": "14:15:00",
          "tobFormatted": "02:15 PM",
          "tobChoice": "approximate",
          "pob": "Mumbai, Maharashtra, India",
          "latitude": 19.0760,
          "longitude": 72.8777,
          "timezone": "Asia/Kolkata (UTC+05:30)",
          "independentlyVerified": true
        },
        "verificationSummary": {
          "bothChartsComputedIndependently": true,
          "birthTimeUncertaintyWarning": "Person B birth time is marked as approximate (±1–2 hours). Lagna degree and Navamsha (D9) ascendant may shift near sign boundaries."
        }
      },

      "2_individualKundaliSummary": {
        "personA": {
          "lagna": { "signNumber": 2, "name": "Taurus", "sanskrit": "Vrishabha", "degree": "14° 28' 12\"" },
          "chandraRashi": { "signNumber": 5, "name": "Leo", "sanskrit": "Simha", "degree": "18° 14' 06\"" },
          "suryaRashi": { "signNumber": 12, "name": "Pisces", "sanskrit": "Meena", "degree": "00° 48' 22\"" },
          "janmaNakshatra": { "name": "Purva Phalguni", "pada": 2, "lord": "Venus" },
          "lagnesh": { "planet": "Venus", "sign": "Capricorn", "house": 9, "dignity": "Friendly" },
          "chandraPosition": { "sign": "Leo", "house": 4, "degree": "18° 14' 06\"", "dignity": "Friendly" },
          "shukraPosition": { "sign": "Capricorn", "house": 9, "degree": "21° 10' 05\"", "dignity": "Friendly" },
          "guruPosition": { "sign": "Scorpio", "house": 7, "degree": "14° 02' 33\"", "dignity": "Friendly" },
          "mangalPosition": { "sign": "Cancer", "house": 3, "degree": "22° 36' 50\"", "dignity": "Debilitated", "isRetrograde": true },
          "seventhHouse": { "sign": "Scorpio", "signNumber": 8, "occupants": ["Jupiter"], "lord": "Mars" },
          "saptamesh": { "planet": "Mars", "sign": "Cancer", "house": 3, "dignity": "Debilitated" },
          "rahuKetuPosition": {
            "rahu": { "sign": "Libra", "house": 6, "degree": "14° 08' 45\"" },
            "ketu": { "sign": "Aries", "house": 12, "degree": "14° 08' 45\"" }
          },
          "navamshaLagna": { "signNumber": 5, "name": "Leo", "sanskrit": "Simha" },
          "navamshaPlanetaryPositions": [
            { "planet": "Sun", "sign": "Cancer", "house": 12, "isVargottama": false },
            { "planet": "Moon", "sign": "Virgo", "house": 2, "isVargottama": false },
            { "planet": "Mars", "sign": "Capricorn", "house": 6, "isVargottama": false },
            { "planet": "Mercury", "sign": "Sagittarius", "house": 5, "isVargottama": false },
            { "planet": "Jupiter", "sign": "Scorpio", "house": 4, "isVargottama": true },
            { "planet": "Venus", "sign": "Cancer", "house": 12, "isVargottama": false },
            { "planet": "Saturn", "sign": "Aries", "house": 9, "isVargottama": false },
            { "planet": "Rahu", "sign": "Aquarius", "house": 7, "isVargottama": false },
            { "planet": "Ketu", "sign": "Leo", "house": 1, "isVargottama": false }
          ],
          "currentDasha": {
            "mahadasha": { "planet": "Sun", "startDate": "2022-12-05", "endDate": "2028-12-05" },
            "antardasha": { "planet": "Saturn", "startDate": "2025-10-11", "endDate": "2026-09-23" }
          }
        },
        "personB": {
          "lagna": { "signNumber": 9, "name": "Sagittarius", "sanskrit": "Dhanu", "degree": "08° 12' 44\"" },
          "chandraRashi": { "signNumber": 12, "name": "Pisces", "sanskrit": "Meena", "degree": "26° 40' 18\"" },
          "suryaRashi": { "signNumber": 5, "name": "Leo", "sanskrit": "Simha", "degree": "05° 18' 09\"" },
          "janmaNakshatra": { "name": "Revati", "pada": 4, "lord": "Mercury" },
          "lagnesh": { "planet": "Jupiter", "sign": "Capricorn", "house": 2, "dignity": "Debilitated", "isRetrograde": true },
          "chandraPosition": { "sign": "Pisces", "house": 4, "degree": "26° 40' 18\"", "dignity": "Friendly" },
          "shukraPosition": { "sign": "Virgo", "house": 10, "degree": "12° 44' 10\"", "dignity": "Debilitated" },
          "guruPosition": { "sign": "Capricorn", "house": 2, "degree": "19° 22' 11\"", "dignity": "Debilitated" },
          "mangalPosition": { "sign": "Libra", "house": 11, "degree": "09° 14' 55\"", "dignity": "Neutral" },
          "seventhHouse": { "sign": "Gemini", "signNumber": 3, "occupants": [], "lord": "Mercury" },
          "saptamesh": { "planet": "Mercury", "sign": "Leo", "house": 9, "dignity": "Friendly" },
          "rahuKetuPosition": {
            "rahu": { "sign": "Leo", "house": 9, "degree": "25° 10' 12\"" },
            "ketu": { "sign": "Aquarius", "house": 3, "degree": "25° 10' 12\"" }
          },
          "navamshaLagna": { "signNumber": 3, "name": "Gemini", "sanskrit": "Mithuna" },
          "navamshaPlanetaryPositions": [
            { "planet": "Sun", "sign": "Taurus", "house": 12, "isVargottama": false },
            { "planet": "Moon", "sign": "Pisces", "house": 10, "isVargottama": true },
            { "planet": "Mars", "sign": "Sagittarius", "house": 7, "isVargottama": false },
            { "planet": "Mercury", "sign": "Scorpio", "house": 6, "isVargottama": false },
            { "planet": "Jupiter", "sign": "Gemini", "house": 1, "isVargottama": false },
            { "planet": "Venus", "sign": "Aries", "house": 11, "isVargottama": false },
            { "planet": "Saturn", "sign": "Cancer", "house": 2, "isVargottama": false },
            { "planet": "Rahu", "sign": "Scorpio", "house": 6, "isVargottama": false },
            { "planet": "Ketu", "sign": "Taurus", "house": 12, "isVargottama": false }
          ],
          "currentDasha": {
            "mahadasha": { "planet": "Venus", "startDate": "2018-06-14", "endDate": "2038-06-14" },
            "antardasha": { "planet": "Jupiter", "startDate": "2024-08-14", "endDate": "2027-04-14" }
          }
        }
      },

      "3_ashtakootaGunaMilan": {
        "totalObtained": 26.5,
        "totalMaximum": 36,
        "kootas": [
          {
            "order": 1,
            "kootaId": "varna",
            "name": "Varna Koota",
            "obtained": 1,
            "maxPoints": 1,
            "calculationMethod": "Compares Moon-sign Varna hierarchy (Brahmin, Kshatriya, Vaishya, Shudra) between Person A and Person B.",
            "meaning": "Ego alignment, spiritual temperament, and work-attitude compatibility.",
            "scoreReason": "Person A Moon sign (Leo -> Kshatriya) is compatible with Person B Moon sign (Pisces -> Brahmin).",
            "maritalImpact": "Promotes mutual respect and shared moral duties."
          },
          {
            "order": 2,
            "kootaId": "vashya",
            "name": "Vashya Koota",
            "obtained": 1,
            "maxPoints": 2,
            "calculationMethod": "Evaluates Vashya category (Chatushpada, Manav, Jalachara, Vanachara, Keeta) derived from Moon Rashi.",
            "meaning": "Mutual magnetic attraction, cooperation, and influence in decision making.",
            "scoreReason": "Leo (Vanachara) and Pisces (Jalachara) yield partial Vashya compatibility (1/2).",
            "maritalImpact": "Healthy cooperation with minor adjustment needed around leadership style."
          },
          {
            "order": 3,
            "kootaId": "tara",
            "name": "Tara Koota",
            "obtained": 3,
            "maxPoints": 3,
            "calculationMethod": "Counts Nakshatra distance from Person B to A and A to B, divided by 9 (Navatara remainder check).",
            "meaning": "Longevity, mutual fortune, and health harmony after marriage.",
            "scoreReason": "Both directional Tara remainders fall in auspicious Taras (Sampat & Sadhana).",
            "maritalImpact": "Supports overall stability, well-being, and mutual luck."
          },
          {
            "order": 4,
            "kootaId": "yoni",
            "name": "Yoni Koota",
            "obtained": 2,
            "maxPoints": 4,
            "calculationMethod": "Pairs Nakshatra Yoni animal symbols (14 Yonis) using classical friendliness matrix.",
            "meaning": "Physical affinity, biological temperament, and marital intimacy.",
            "scoreReason": "Purva Phalguni (Mushak/Rat) and Revati (Gaja/Elephant) have neutral Yoni relation.",
            "maritalImpact": "Satisfactory physical compatibility supported by mutual consideration."
          },
          {
            "order": 5,
            "kootaId": "graha_maitri",
            "name": "Graha Maitri Koota",
            "obtained": 5,
            "maxPoints": 5,
            "calculationMethod": "Compares natural planetary friendship (Naisargika Maitri) between Moon sign lords of both partners.",
            "meaning": "Psychological rapport, friendship, mental harmony, and intellectual understanding.",
            "scoreReason": "Sun (Leo lord) and Jupiter (Pisces lord) are natural friends.",
            "maritalImpact": "Strong mental resonance and friendly communication."
          },
          {
            "order": 6,
            "kootaId": "gana",
            "name": "Gana Koota",
            "obtained": 5,
            "maxPoints": 6,
            "calculationMethod": "Matches Nakshatra Gana temperament (Deva, Manushya, Rakshasa) per Brihat Parashara / Muhurta Chintamani.",
            "meaning": "Daily temperament, conflict response, and behavioral compatibility.",
            "scoreReason": "Person A is Manushya Gana and Person B is Deva Gana; harmonious temperament combination.",
            "maritalImpact": "Balanced household harmony and polite conflict resolution."
          },
          {
            "order": 7,
            "kootaId": "bhakoot",
            "name": "Bhakoot Koota",
            "obtained": 1.5,
            "maxPoints": 7,
            "calculationMethod": "Checks mutual house distance between Moon signs (1/1, 3/11, 4/10, 5/9, 6/8, 2/12).",
            "meaning": "Emotional flow, prosperity, and family growth.",
            "scoreReason": "Leo to Pisces is a 6/8 (Shadashtak) count, triggering deduction; mitigated partially by Graha Maitri friendship.",
            "maritalImpact": "Requires conscious empathy during emotional misunderstandings."
          },
          {
            "order": 8,
            "kootaId": "nadi",
            "name": "Nadi Koota",
            "obtained": 8,
            "maxPoints": 8,
            "calculationMethod": "Checks Nakshatra Nadi group (Aadya, Madhya, Antya) across both partners.",
            "meaning": "Vitality, constitution, and genetic/progeny vitality.",
            "scoreReason": "Purva Phalguni (Madhya Nadi) vs Revati (Antya Nadi) are distinct Nadis.",
            "maritalImpact": "Full Nadi vitality with no Nadi Dosha."
          }
        ],
        "finalResult": {
          "obtained": 26.5,
          "outOf": 36,
          "individualKootaMeaningSummary": "Strong Tara, Graha Maitri, Gana, and Nadi scores offset partial Vashya, Yoni, and 6/8 Bhakoot reductions.",
          "reasonsForScoreVariance": [
            "Points gained fully from Tara (3/3), Graha Maitri (5/5), and Nadi (8/8).",
            "Points reduced primarily in Bhakoot due to 6/8 Moon Rashi distance."
          ],
          "probableMaritalImpact": "Mentally compatible and supportive union with occasional emotional differences solvable through communication."
        }
      },

      "4_ashtakootaDetailedAnalysis": [
        {
          "kootaId": "varna",
          "name": "Varna Koota",
          "obtained": 1,
          "maxPoints": 1,
          "personAInfo": "Leo Moon Rashi -> Kshatriya Varna",
          "personBInfo": "Pisces Moon Rashi -> Brahmin Varna",
          "compatibilityBetweenBoth": "Respectful alignment in ethical outlook and social values.",
          "howCalculated": "Moon Rashi Varna order rule (Brahmin > Kshatriya > Vaishya > Shudra).",
          "reasonForPointReduction": "None (full 1/1 awarded).",
          "traditionalAstrologicalMeaning": "Represents dharma, values, and spiritual ego harmony.",
          "practicalLifeOutcome": "Partners respect each other's worldview and responsibilities."
        },
        {
          "kootaId": "vashya",
          "name": "Vashya Koota",
          "obtained": 1,
          "maxPoints": 2,
          "personAInfo": "Leo -> Vanachara (Quadruped/Wild category)",
          "personBInfo": "Pisces -> Jalachara (Aquatic category)",
          "compatibilityBetweenBoth": "Moderate cooperation; neither partner dominates easily.",
          "howCalculated": "Classical Vashya affinity matrix between Leo and Pisces.",
          "reasonForPointReduction": "Vanachara and Jalachara belong to neutral categories, deducting 1 point.",
          "traditionalAstrologicalMeaning": "Measures instinctive attraction and willingness to accommodate.",
          "practicalLifeOutcome": "Equal partnership requiring explicit mutual agreements."
        },
        {
          "kootaId": "tara",
          "name": "Tara Koota",
          "obtained": 3,
          "maxPoints": 3,
          "personAInfo": "Purva Phalguni Nakshatra",
          "personBInfo": "Revati Nakshatra",
          "compatibilityBetweenBoth": "Highly supportive destiny alignment.",
          "howCalculated": "Both forward and reverse Nakshatra counts yield auspicious Taras.",
          "reasonForPointReduction": "None (full 3/3 awarded).",
          "traditionalAstrologicalMeaning": "Indicates planetary blessings on health and joint fortune.",
          "practicalLifeOutcome": "Smooth recovery from setbacks and mutual support in major milestones."
        },
        {
          "kootaId": "yoni",
          "name": "Yoni Koota",
          "obtained": 2,
          "maxPoints": 4,
          "personAInfo": "Purva Phalguni -> Mushak Yoni",
          "personBInfo": "Revati -> Gaja Yoni",
          "compatibilityBetweenBoth": "Neutral temperament; comfortable with patience.",
          "howCalculated": "14x14 classical animal Yoni table.",
          "reasonForPointReduction": "Mushak-Gaja falls in the Neutral tier (2/4) rather than Friendly/Same tier.",
          "traditionalAstrologicalMeaning": "Reflects physical comfort and instinctual chemistry.",
          "practicalLifeOutcome": "Comfort deepens naturally with emotional trust."
        },
        {
          "kootaId": "graha_maitri",
          "name": "Graha Maitri Koota",
          "obtained": 5,
          "maxPoints": 5,
          "personAInfo": "Moon Lord: Sun (Leo)",
          "personBInfo": "Moon Lord: Jupiter (Pisces)",
          "compatibilityBetweenBoth": "Excellent intellectual friendship and mental warmth.",
          "howCalculated": "Naisargika Maitri check between Sun and Jupiter (mutual friends).",
          "reasonForPointReduction": "None (full 5/5 awarded).",
          "traditionalAstrologicalMeaning": "Denotes mental compatibility and affectionate dialogue.",
          "practicalLifeOutcome": "Both understand each other's thought process easily."
        },
        {
          "kootaId": "gana",
          "name": "Gana Koota",
          "obtained": 5,
          "maxPoints": 6,
          "personAInfo": "Manushya Gana",
          "personBInfo": "Deva Gana",
          "compatibilityBetweenBoth": "Harmonious blend of practicality and gentleness.",
          "howCalculated": "Gana pairing table (Deva-Manushya receives 5/6).",
          "reasonForPointReduction": "Minor 1-point deduction since Ganas are not identical (Manushya vs Deva).",
          "traditionalAstrologicalMeaning": "Shows compatibility of core nature and temperament.",
          "practicalLifeOutcome": "Warm domestic balance combining empathy with practical realism."
        },
        {
          "kootaId": "bhakoot",
          "name": "Bhakoot Koota",
          "obtained": 1.5,
          "maxPoints": 7,
          "personAInfo": "Leo Moon (Sign 5)",
          "personBInfo": "Pisces Moon (Sign 12)",
          "compatibilityBetweenBoth": "6/8 Shadashtak pattern offset by strong Rashi-lord friendship.",
          "howCalculated": "Distance A->B = 8, B->A = 6 -> 6/8 Shadashtak.",
          "reasonForPointReduction": "6/8 positional relationship triggers classical Bhakoot reduction.",
          "traditionalAstrologicalMeaning": "Reflects emotional rhythm and shared prosperity flow.",
          "practicalLifeOutcome": "Different emotional reaction speeds; patience keeps misunderstandings brief."
        },
        {
          "kootaId": "nadi",
          "name": "Nadi Koota",
          "obtained": 8,
          "maxPoints": 8,
          "personAInfo": "Madhya Nadi",
          "personBInfo": "Antya Nadi",
          "compatibilityBetweenBoth": "Distinct Nadis — completely free from Nadi Dosha.",
          "howCalculated": "27-Nakshatra Nadi table verification.",
          "reasonForPointReduction": "None (full 8/8 awarded).",
          "traditionalAstrologicalMeaning": "Governs physiological vitality and family continuity.",
          "practicalLifeOutcome": "Positive physiological and energetic vitality."
        }
      ],

      "5_mangalDoshaAnalysis": {
        "personA": {
          "marsFromLagna": { "house": 3, "isDoshaPosition": false },
          "marsFromMoon": { "house": 12, "isDoshaPosition": true },
          "marsFromVenus": { "house": 7, "isDoshaPosition": true },
          "marsActualHouseAndSign": { "house": 3, "sign": "Cancer", "dignity": "Debilitated" },
          "severity": "Mild (Partial from Moon & Venus only)",
          "traditionalFormationRulesChecked": [
            "Mars in 1, 2, 4, 7, 8, or 12 from Lagna (Not present: House 3)",
            "Mars in 1, 2, 4, 7, 8, or 12 from Moon (Present: House 12)",
            "Mars in 1, 2, 4, 7, 8, or 12 from Venus (Present: House 7)"
          ],
          "cancellationRulesApplied": [
            {
              "ruleName": "Mars in Cancer / Debilitated & Lagna 3rd House",
              "applies": true,
              "explanation": "Lagna placement in House 3 does not trigger Lagna Mangal Dosha; benefic Jupiter aspects Moon."
            }
          ],
          "remedies": [
            "Cultivate calm dialogue during assertive disagreements.",
            "Chant Hanuman Chalisa or practice Tuesday charitable acts if inclined."
          ]
        },
        "personB": {
          "marsFromLagna": { "house": 11, "isDoshaPosition": false },
          "marsFromMoon": { "house": 8, "isDoshaPosition": true },
          "marsFromVenus": { "house": 2, "isDoshaPosition": true },
          "marsActualHouseAndSign": { "house": 11, "sign": "Libra", "dignity": "Neutral" },
          "severity": "Mild (Partial from Moon & Venus only)",
          "traditionalFormationRulesChecked": [
            "Mars in 1, 2, 4, 7, 8, or 12 from Lagna (Not present: House 11)",
            "Mars in 1, 2, 4, 7, 8, or 12 from Moon (Present: House 8)",
            "Mars in 1, 2, 4, 7, 8, or 12 from Venus (Present: House 2)"
          ],
          "cancellationRulesApplied": [
            {
              "ruleName": "11th House Upachaya Placement Cancellation",
              "applies": true,
              "explanation": "Mars in 11th house from Lagna confers strong constructive drive without Lagna Kuja Dosha."
            }
          ],
          "remedies": [
            "Practice patience in family financial/domestic debates."
          ]
        },
        "coupleComparison": {
          "balanceDescription": "Both charts show zero Lagna Mangal Dosha and mild Moon/Venus positional similarity, balancing assertiveness equally.",
          "finalConclusion": {
            "personAHasMangalDosha": false,
            "personBHasMangalDosha": false,
            "doshaStatusLabel": "Non-Manglik / Mild Balanced (Neutralized)",
            "isBalanced": true,
            "probableOutcomeAsPerRules": "No sharp Kuja Dosha mismatch; mutual energy levels remain balanced."
          }
        }
      },

      "6_nadiDoshaAnalysis": {
        "personANadi": "Madhya",
        "personBNadi": "Antya",
        "nadiCategoriesChecked": ["Aadya", "Madhya", "Antya"],
        "hasNadiDosha": false,
        "formationReason": "Nadi Dosha arises only when both partners share the same Nadi; here Person A is Madhya and Person B is Antya.",
        "traditionalCancellationRules": [
          "Same Rashi with different Nakshatras cancels Nadi Dosha",
          "Different Rashis with same Nakshatra cancels Nadi Dosha",
          "Different Padas within same Nakshatra reduces intensity"
        ],
        "exceptionsVerified": {
          "checkedMultipleRules": true,
          "exceptionTriggered": "Not needed (Nadhis are distinct)",
          "nakshatraAndPadaAnalysis": "Person A Purva Phalguni (Pada 2, Madhya) and Person B Revati (Pada 4, Antya) belong to distinct Nadis and different elements."
        }
      },

      "7_bhakootDoshaAnalysis": {
        "personAMoonSign": "Leo (Simha)",
        "personBMoonSign": "Pisces (Meena)",
        "mutualHouseDistance": "6 / 8",
        "relationsChecked": {
          "is2_12": false,
          "is5_9": false,
          "is6_8": true
        },
        "formationReason": "Person B Moon sign (Pisces) is 8th from Person A Moon sign (Leo), forming a 6/8 Shadashtak pattern.",
        "traditionalParihar": "According to classical Muhurta texts, 6/8 Bhakoot Dosha is neutralized when Rashi lords share natural planetary friendship (Maitri).",
        "grahaMaitriAndExceptions": {
          "grahaMaitriCancelled": true,
          "explanation": "Leo lord Sun and Pisces lord Jupiter are mutual friends (Mitra), cancelling Bhakoot Dosha affliction."
        },
        "finalBhakootAnalysis": "Classical Shadashtak Dosha stands cancelled via Sun-Jupiter friendship; mindful emotional communication is still advised."
      },

      "8_seventhHouseAnalysis": {
        "personA": {
          "seventhHouseSign": "Scorpio",
          "planetsInSeventhHouse": ["Jupiter"],
          "saptameshStatus": { "planet": "Mars", "sign": "Cancer", "house": 3, "dignity": "Debilitated" },
          "saptameshPlacementHouse": 3,
          "saptameshAspects": ["6th House", "9th House", "10th House"],
          "beneficMaleficInfluences": "Strong benefic Jupiter occupies 7th house, protecting partnership harmony despite Saptamesh Mars debilitation.",
          "seventhHouseStrength": { "bhavabalaRupas": 7.8, "rating": "Strong" },
          "yogasInSeventhHouse": ["Guru-in-7th Protective Yoga"],
          "traditionalMarriageIndications": "Indicates a wise, ethical, and supportive spouse."
        },
        "personB": {
          "seventhHouseSign": "Gemini",
          "planetsInSeventhHouse": [],
          "saptameshStatus": { "planet": "Mercury", "sign": "Leo", "house": 9, "dignity": "Friendly" },
          "saptameshPlacementHouse": 9,
          "saptameshAspects": ["3rd House"],
          "beneficMaleficInfluences": "7th lord Mercury sits well in 9th house (Bhagya Bhava) with Sun, though Rahu conjunction adds high ambitions.",
          "seventhHouseStrength": { "bhavabalaRupas": 7.1, "rating": "Good" },
          "yogasInSeventhHouse": ["Lagna-Lord Aspect on 7th (Jupiter/9th synergy)"],
          "traditionalMarriageIndications": "Indicates an articulate, intelligent partner who brings dharmic growth."
        }
      },

      "9_navamshaChartAnalysis": {
        "personA": {
          "navamshaLagna": "Leo",
          "navamshaSeventhHouse": "Aquarius (with Rahu)",
          "navamshaSaptamesh": { "planet": "Saturn", "sign": "Aries", "house": 9 },
          "navamshaVenus": { "sign": "Cancer", "house": 12 },
          "navamshaJupiter": { "sign": "Scorpio", "house": 4 },
          "navamshaMars": { "sign": "Capricorn", "house": 6 },
          "navamshaPlanetaryPositions": [
            { "planet": "Jupiter", "sign": "Scorpio", "house": 4 },
            { "planet": "Mars", "sign": "Capricorn", "house": 6 }
          ],
          "d1VsD9Comparison": "Mars moves from debilitated Cancer (D1) to exalted Capricorn (D9), showing growing marital strength over time.",
          "vargottamaPlanets": ["Jupiter"],
          "marriageYogas": ["Vargottama Jupiter Blessing"],
          "traditionalMarriedLifeQuality": "Steady emotional maturation and strong domestic foundation."
        },
        "personB": {
          "navamshaLagna": "Gemini",
          "navamshaSeventhHouse": "Sagittarius (with Mars)",
          "navamshaSaptamesh": { "planet": "Jupiter", "sign": "Gemini", "house": 1 },
          "navamshaVenus": { "sign": "Aries", "house": 11 },
          "navamshaJupiter": { "sign": "Gemini", "house": 1 },
          "navamshaMars": { "sign": "Sagittarius", "house": 7 },
          "navamshaPlanetaryPositions": [
            { "planet": "Moon", "sign": "Pisces", "house": 10 },
            { "planet": "Jupiter", "sign": "Gemini", "house": 1 }
          ],
          "d1VsD9Comparison": "Jupiter improves from debilitated Capricorn (D1) to Lagna Kendra Gemini (D9); Venus improves from Virgo (D1) to Aries (D9).",
          "vargottamaPlanets": ["Moon"],
          "marriageYogas": ["D9 Saptamesh-in-Lagna Parivartana"],
          "traditionalMarriedLifeQuality": "Supportive spouse partnership after initial lifestyle adjustments."
        }
      },

      "10_venusAndJupiterAnalysis": {
        "venus": {
          "personA": { "sign": "Capricorn", "house": 9, "strengthAndState": "Friendly, steady", "aspects": "Jovian trine influence", "impact": "Loyal, commitment-oriented affection." },
          "personB": { "sign": "Virgo", "house": 10, "strengthAndState": "Debilitated in D1 (Neechabhanga in D9)", "aspects": "No harsh malefic affliction", "impact": "Thoughtful, perfectionist expectations balanced in D9." }
        },
        "jupiter": {
          "personA": { "sign": "Scorpio", "house": 7, "strengthAndState": "Vargottama, strong", "aspects": "Aspects 1st, 11th, 3rd houses", "familyRole": "Anchors dharmic values, honesty, and household stability." },
          "personB": { "sign": "Capricorn", "house": 2, "strengthAndState": "Debilitated in D1, strong in D9 Kendra", "aspects": "Aspects 6th, 8th, 10th houses", "familyRole": "Focuses on steady family wealth and practical household wisdom." }
        }
      },

      "11_emotionalAndMentalCompatibility": {
        "moonSigns": { "personA": "Leo", "personB": "Pisces" },
        "moonPositions": "Person A Moon in 4th Kendra (Leo); Person B Moon in 4th Kendra (Pisces).",
        "emotionalTemperament": "A is warm and expressive; B is intuitive and sensitive.",
        "mentalCompatibility": "High (5/5 Graha Maitri between Sun & Jupiter).",
        "thinkingPattern": "A thinks decisively; B reflects empathetically before concluding.",
        "angerAndRestraint": "A cools down quickly when heard; B tends to withdraw if overwhelmed.",
        "emotionalNeeds": "Appreciation & clarity for A; gentleness & emotional safety for B.",
        "communicationHarmony": "Strong overall dialogue with mutual respect.",
        "mutualUnderstandingAbility": "Above average when neither rushes emotional conversations."
      },

      "12_loveAndRomanticCompatibility": {
        "venusMutualCompatibility": "Capricorn & Virgo Venus share practical Earth-sign loyalty.",
        "marsMutualCompatibility": "Water & Air Mars blend action with diplomacy.",
        "fifthHouseAnalysis": "Both 5th-house influences support creative affection and sincerity.",
        "loveAndAttraction": "Steady growth of admiration and devotion over time.",
        "romanticTemperament": "Thoughtful gestures and loyalty over impulsive drama.",
        "emotionalIntimacy": "Deepens considerably after open conversations.",
        "mutualExpectations": "Commitment, honesty, and shared life direction.",
        "potentialChallenges": "Balancing pragmatic schedules with romantic spontaneity."
      },

      "13_physicalAndPersonalityCompatibility": {
        "lagnaCompatibility": "Taurus Lagna (Earth) and Sagittarius Lagna (Fire) complement stability with vision.",
        "natureAndPersonality": "Grounded steadiness balanced by optimism and idealism.",
        "lifestyle": "Both appreciate family dignity, comfort, and purposeful living.",
        "physicalEnergy": "Complementary pace; A brings endurance, B brings adaptability.",
        "mutualAttraction": "Moderate-to-high mutual warmth.",
        "dailyHabits": "Structured routines (A) vs flexible creative schedules (B).",
        "personalFreedomAndSpace": "Important for B (Sagittarius Lagna) while A values reliability."
      },

      "14_financialAndWealthCompatibility": {
        "secondHouses": { "personA": "Gemini (Lord Mercury in 10th)", "personB": "Capricorn (Jupiter present)" },
        "eleventhHouses": { "personA": "Pisces (Lord Jupiter in 7th)", "personB": "Libra (Mars present)" },
        "secondAndEleventhLords": "Strong Mercury and Jupiter connections support sustainable household income.",
        "jupiterAndVenusInfluence": "Favor asset acquisition and thoughtful lifestyle spending.",
        "financialMindset": "Conservative savings paired with long-term family asset building.",
        "savingAndSpendingPattern": "Structured budgeting prevents friction.",
        "financialDecisionMaking": "Joint review before large investments works best.",
        "jointFinancialPlanning": "Highly favorable for property and long-term reserves.",
        "wealthCreationPotential": "Good combined career and business growth trajectory."
      },

      "15_careerAndProfessionalCompatibility": {
        "tenthHouses": { "personA": "Aquarius", "personB": "Virgo (with Venus)" },
        "tenthLordStatus": "Saturn well placed (A); Mercury strong in 9th (B).",
        "careerDirection": "Technology/analytics/management (A) and consulting/creative/education (B).",
        "jobVsBusinessTendency": "Strong service/leadership path with selective entrepreneurial scope.",
        "mutualCareerSupport": "Jupiter 7th-house link fosters encouragement of each other's ambitions.",
        "relocationAndTravelIndications": "Moderate indications for work-related travel or metro relocation.",
        "businessPartnershipSuitability": "Feasible when roles are clearly separated."
      },

      "16_familyAndDomesticLife": {
        "fourthHouseAnalysis": "Both charts have Moon occupying the 4th Kendra — strong attachment to peaceful home life.",
        "secondHouseAnalysis": "Respectful speech and focus on family cohesion.",
        "familyAtmosphere": "Warm, value-driven, and supportive of elders.",
        "homeAndStability": "Good prospects for comfortable residence and property stability.",
        "familyResponsibilities": "Both take elder-care and domestic duties seriously.",
        "inLawsAndNatalFamilyAdjustment": "Positive mutual goodwill aided by Deva/Manushya temperament.",
        "domesticChallenges": "Avoid carrying workplace stress into evening family discussions."
      },

      "17_childrenAndProgenyAnalysis": {
        "fifthHouse": { "personA": "Virgo", "personB": "Aries" },
        "fifthLord": { "personA": "Mercury in 10th", "personB": "Mars in 11th" },
        "jupiterPosition": "Vargottama Jupiter (A) and strong D9 Lagna Jupiter (B) give positive traditional indications.",
        "seventhAndNinthIndications": "9th house dharma links reinforce family continuity.",
        "navamshaProgenyFactors": "Distinguished Madhya-Antya Nadi and benefic D9 Jupiter support progeny harmony.",
        "traditionalAstrologicalSummary": "Classical indicators appear supportive for family expansion and parenting balance.",
        "medicalDisclaimer": "Traditional Vedic astrology offers symbolic insights only and does NOT constitute medical fertility assessment or any guarantee of progeny."
      },

      "18_dashaCompatibility": {
        "personA": {
          "currentMahadasha": "Sun (Dec 2022 – Dec 2028)",
          "currentAntardasha": "Saturn (Oct 2025 – Sep 2026)",
          "mahadashaLordStatus": "Sun in 11th (Upachaya gain house)",
          "antardashaLordStatus": "Saturn in 10th (Karma Bhava)",
          "marriagePlanetInfluence": "Upcoming Jupiter/Mercury transits activate 7th house house-lord connections."
        },
        "personB": {
          "currentMahadasha": "Venus (Jun 2018 – Jun 2038)",
          "currentAntardasha": "Jupiter (Aug 2024 – Apr 2027)",
          "mahadashaLordStatus": "Venus in 10th Kendra",
          "antardashaLordStatus": "Lagna lord Jupiter in 2nd family house",
          "marriagePlanetInfluence": "Venus-Jupiter period classically activates marriage & family settlement."
        },
        "mutualDashaRelationship": "Both run constructive career/family-oriented Dasha sequences without harsh concurrent Pitru/Maraka triggers.",
        "upcomingMahadashaChanges": "Person A transitions to Moon Mahadasha in Dec 2028 (4th domestic house lord); Person B enters Venus-Saturn in Apr 2027.",
        "importantPeriodsAnalysis": "2026–2028 aligns well for partnership commitment and domestic stability."
      },

      "19_transitCompatibility": {
        "jupiterTransit": "Jupiter transit activates favorable trines over Person B Moon/7th connections.",
        "saturnTransit": "Saturn transit encourages mature responsibility in home and career duties.",
        "rahuKetuTransit": "Rahu-Ketu axis advises clear communication and avoiding hasty assumptions.",
        "impactOnBothMoonSigns": "Balanced overall; calm pacing reduces transient restlessness.",
        "seventhHouseTransits": "Auspicious benefic aspects over 7th house axis during upcoming quarters.",
        "importantMaritalPeriods": "Mid-2026 to late-2027 highlighted for family milestones.",
        "upcomingOpportunitiesAndChallenges": "Opportunity: home/career stabilization. Challenge: managing work-life schedule balance."
      },

      "20_kujaOtherDoshaAndYogaAnalysis": {
        "mangalDosha": { "present": false, "status": "Cancelled / Mild Balanced", "rule": "Lagna houses 3 and 11 exempt from Lagna Kuja Dosha." },
        "nadiDosha": { "present": false, "status": "Not Present", "rule": "Madhya vs Antya Nadis." },
        "bhakootDosha": { "present": false, "status": "Cancelled", "rule": "6/8 cancelled by Sun-Jupiter Graha Maitri." },
        "grahanYoga": { "presentInPersonA": false, "presentInPersonB": false, "notes": "Sun-Rahu in B are >19° apart; no close Grahan Dosha." },
        "kaalSarpYoga": { "presentInPersonA": false, "presentInPersonB": false, "notes": "Planets occupy both sides of the Rahu-Ketu axis." },
        "shrapitYoga": { "presentInPersonA": false, "presentInPersonB": false, "notes": "No Saturn-Rahu conjunction." },
        "pitruDoshaRulesChecked": { "present": false, "notes": "9th house and Sun evaluated in both charts; no severe affliction." },
        "otherMarriageYogas": ["Vargottama Jupiter 7th Protection (Person A)", "Saptamesh in 9th Bhagya (Person B)"],
        "cancellationRulesApplied": ["Bhakoot Graha Maitri Cancellation", "D9 Neechabhanga upliftment"],
        "auspiciousYogasAndOutcomes": ["Budha-Aditya Yoga in B's 9th house fosters wisdom and shared values."]
      },

      "21_overallCompatibilityScore": {
        "scoreSeparationNotice": "Ashtakoota Guna points (26.5/36) and multi-factor astrological domain evaluations are reported separately and do not represent a scientifically validated percentage.",
        "categories": [
          { "id": "ashtakoota", "label": "Ashtakoota Compatibility", "score": "26.5 / 36 Gunas", "rating": "Good", "observation": "Strong Tara, Graha Maitri, Gana, and Nadi.", "explanation": "Traditional 36-point matrix meets auspicious threshold with Bhakoot mitigated." },
          { "id": "emotional", "label": "Emotional Compatibility", "score": "7.5 / 10", "rating": "Good", "observation": "Complementary Moon Kendras.", "explanation": "Mutual care is high; pace of expressing feelings differs mildly." },
          { "id": "mental", "label": "Mental Compatibility", "score": "9.0 / 10", "rating": "High", "observation": "Sun-Jupiter 5/5 Maitri.", "explanation": "High alignment in philosophy, ethics, and problem-solving." },
          { "id": "love", "label": "Love Compatibility", "score": "7.8 / 10", "rating": "Good", "observation": "Earth-sign Venus harmony.", "explanation": "Loyal and steady affection strengthens over time." },
          { "id": "physical", "label": "Physical Compatibility", "score": "7.2 / 10", "rating": "Moderate-Good", "observation": "Neutral Yoni balanced by Lagna warmth.", "explanation": "Comfortable connection with mutual respect." },
          { "id": "financial", "label": "Financial Compatibility", "score": "8.4 / 10", "rating": "High", "observation": "Strong 2nd/11th lords.", "explanation": "Prudent saving and long-term asset building potential." },
          { "id": "family", "label": "Family Compatibility", "score": "8.5 / 10", "rating": "High", "observation": "4th-house Moons in both charts.", "explanation": "Shared priority on elders, home peace, and domestic stability." },
          { "id": "career", "label": "Career Compatibility", "score": "8.0 / 10", "rating": "Good", "observation": "10th-house Jupiter & Mercury support.", "explanation": "Mutual encouragement for professional milestones." },
          { "id": "d1Chart", "label": "D1 Chart Compatibility", "score": "8.0 / 10", "rating": "Good", "observation": "7th-house Jupiter protection.", "explanation": "Strong protective factors outweigh Mars D1 debilitation." },
          { "id": "d9Chart", "label": "D9 Chart Compatibility", "score": "8.6 / 10", "rating": "High", "observation": "Vargottama Jupiter & D9 exaltation.", "explanation": "Marriage resilience deepens significantly in Navamsha." },
          { "id": "dasha", "label": "Dasha Compatibility", "score": "8.2 / 10", "rating": "High", "observation": "Aligned Venus-Jupiter and Sun-Saturn cycles.", "explanation": "Supportive timing without harsh conflict periods." }
        ]
      },

      "22_strengthsOfRelationship": [
        "5/5 Graha Maitri and distinct Madhya-Antya Nadi ensure strong mental rapport and vitality.",
        "Jupiter in Person A's 7th house (Vargottama) strongly safeguards marital ethics and warmth.",
        "4th-house Moon in both D1 charts indicates deep mutual commitment to a peaceful family home.",
        "D9 Navamsha strengthens both charts significantly over the long term."
      ],

      "23_possibleChallenges": {
        "summaryItems": [
          "6/8 Moon Rashi distance (cancelled via Maitri) can create different emotional processing speeds.",
          "Person B's approximate birth time requires confirming D9 Lagna boundaries if exact certificate time becomes available.",
          "Work-life boundaries during busy career transits."
        ],
        "practicalResolutionGuidance": [
          "Keep difficult emotional discussions calm and unhurried.",
          "Establish clear weekly family time and joint financial checkpoints."
        ]
      },

      "24_remediesAndRecommendations": {
        "traditionalRemedies": [
          "Practice Thursday gratitude or offer yellow flowers/fruits respectfully.",
          "Observe simple charitable acts (annadaan or helping students) on auspicious days."
        ],
        "mantrasAndStotras": [
          "Om Brihaspataye Namah (for wisdom & domestic peace)",
          "Vishnu Sahasranama or Gayatri Mantra listening/chanting"
        ],
        "communicationAndUnderstandingGuidance": [
          "Express expectations clearly instead of assuming the partner notices silently.",
          "Appreciate differences between decisive (Leo) and reflective (Pisces) temperaments."
        ],
        "nonCoercivePolicy": "No expensive gemstones or mandatory rituals are required. Remedies are voluntary spiritual practices and do not guarantee marriage outcomes."
      },

      "25_finalMatchmakingVerdict": {
        "totalAshtakootaPoints": "26.5 / 36",
        "majorPositiveYogas": ["Vargottama Jupiter in 7th", "Sun-Jupiter 5/5 Graha Maitri", "D9 Mars Exaltation"],
        "majorChallenges": ["6/8 Moon distance (cancelled)", "Approximate TOB for Person B"],
        "mangalDoshaStatus": "Non-Manglik / Balanced",
        "nadiDoshaStatus": "Not Present (Madhya vs Antya)",
        "bhakootDoshaStatus": "Cancelled via Graha Maitri",
        "d1AndD9Conclusion": "Strong long-term progression from D1 to D9 Navamsha.",
        "mentalAndEmotionalSummary": "High intellectual camaraderie with complementary emotional sensitivity.",
        "financialAndFamilySummary": "Solid domestic foundation and joint asset prospects.",
        "dashaAndTransitSummary": "Constructive upcoming 2026–2028 timeframe.",
        "verdictCategory": "Good Compatibility",
        "allowedVerdictCategories": [
          "Highly Compatible",
          "Good Compatibility",
          "Moderate Compatibility",
          "Requires Deeper Consideration"
        ],
        "combinedTraditionalConclusion": "From a classical Parashari and Ashtakoota perspective, this union shows good compatibility grounded in mutual respect, strong D9 progression, and free Nadi/Manglik balance.",
        "advisoryNote": "This classification is based on traditional Vedic astrology principles and serves as guidance rather than a final marriage decision."
      },

      "26_technicalCalculationAndSourceReferences": {
        "calculationEngineVersion": "vidhilikhit-astro-engine v2.4.1 (Deterministic)",
        "ayanamsaUsed": "Lahiri (Chitrapaksha) True Chitrapaksha",
        "houseSystem": "Whole Sign / Placidus Bhava Chalit (Sripati)",
        "birthTimeAccuracy": {
          "personA": "exact",
          "personB": "approximate (±1–2 hours; D9 Lagna sensitivity noted)"
        },
        "planetaryPositionsMeta": "Swiss Ephemeris / Mean Rahu-Ketu Mode",
        "d1ChartDataAvailable": true,
        "d9ChartDataAvailable": true,
        "nakshatraAndPadaMeta": "27-Nakshatra sidereal division (13°20' per star, 3°20' per Pada)",
        "ashtakootaCalculationRules": "Brihat Parashara Hora Shastra & Muhurta Chintamani (36-Point System)",
        "doshaCalculationRules": "Mangal (Lagna/Moon/Venus), Nadi, Bhakoot, Grahan, Kaal Sarp, Pitru multi-factor check",
        "cancellationRulesApplied": [
          "Bhakoot Graha Maitri Parihar",
          "Lagna 3rd/11th Kuja Exemption",
          "Nadi & D9 Neechabhanga checks"
        ],
        "dashaCalculationMethod": "Vimshottari 120-Year Sidereal Year (365.2425 days)",
        "transitCalculationMethod": "Sidereal Gochara relative to Natal Moon & Natal 7th House",
        "sourceBooksAndReferences": [
          "Brihat Parashara Hora Shastra (BPHS)",
          "Muhurta Chintamani",
          "Phaladeepika",
          "Saravali"
        ],
        "knowledgeBaseVersion": "vedic_kb_v3.2",
        "reportGenerationVersion": "matchmaking_report_v1.0"
      }
    }
  },
  "timestamp": "2026-11-29T07:36:10.000Z"
}
```

---

### 5.3 Modular Section Endpoints (Optional Split Fetch for Performance)

If the frontend or web viewer prefers lazy-loading heavy charts/narratives tab-by-tab instead of downloading all 26 sections in a single payload, expose these read-only sub-resources from the same `reportId`:

#### 5.3.1 Kundali Comparison & Charts
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId/kundali-comparison?lang=mr`
- **Returns Sections**: `1_couplePersonalDetails`, `2_individualKundaliSummary`, `8_seventhHouseAnalysis`, `9_navamshaChartAnalysis`, `10_venusAndJupiterAnalysis`.

#### 5.3.2 Ashtakoota, Doshas & Yogas
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId/ashtakoota-doshas?lang=mr`
- **Returns Sections**: `3_ashtakootaGunaMilan`, `4_ashtakootaDetailedAnalysis`, `5_mangalDoshaAnalysis`, `6_nadiDoshaAnalysis`, `7_bhakootDoshaAnalysis`, `20_kujaOtherDoshaAndYogaAnalysis`.

#### 5.3.3 Life Domains, Dasha & Transits
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId/life-compatibility?lang=mr`
- **Returns Sections**: `11_emotionalAndMentalCompatibility` through `19_transitCompatibility`.

#### 5.3.4 Compatibility Scores, Remedies, Verdict & Technical References
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId/verdict-references?lang=mr`
- **Returns Sections**: `21_overallCompatibilityScore` through `26_technicalCalculationAndSourceReferences`.

---

### 5.4 Async PDF Status & Download Endpoints

#### 5.4.1 Check Matchmaking Report PDF Status
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId/pdf/status?lang=mr`
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "PDF status retrieved successfully",
  "data": {
    "reportId": "mm_rep_20261129_9041",
    "language": "mr",
    "status": "ready",
    "downloadUrl": "https://cdn.vidhilikhit.net/matchmaking-reports/mm_rep_20261129_9041_mr.pdf",
    "fileName": "Aarav_Ananya_MatchmakingReport_mr.pdf",
    "pageCount": 28,
    "generatedAt": "2026-11-29T07:36:18.000Z"
  },
  "timestamp": "2026-11-29T07:36:18.000Z"
}
```

#### 5.4.2 Download Matchmaking Report PDF
- **Method & Route**: `GET /api/v1/matchmaking/report/:reportId/pdf/download?lang=mr`
- **Response**: `200 OK` with `Content-Type: application/pdf` and `Content-Disposition: attachment; filename="Aarav_Ananya_MatchmakingReport_mr.pdf"`, or `302 Found` redirect to signed CDN PDF URL.

#### 5.4.3 List Saved Matchmaking Reports (User History)
- **Method & Route**: `GET /api/v1/matchmaking/reports?profileId=prof_01&page=1&limit=10`
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "reportId": "mm_rep_20261129_9041",
        "matchId": "match_83921",
        "personAName": "Aarav Rajesh Kulkarni",
        "personBName": "Ananya Vivek Deshmukh",
        "totalGunas": 26.5,
        "verdictCategory": "Good Compatibility",
        "language": "mr",
        "generatedAt": "2026-11-29T07:36:10.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1
    }
  },
  "timestamp": "2026-11-29T07:36:20.000Z"
}
```

---

## 6. Section-to-Field Traceability Checklist (26/26 PDF Requirements)

| PDF Section | API Path in `GET /api/v1/matchmaking/report/:reportId` | Covered Fields |
| :--- | :--- | :--- |
| 1. Couple Personal Details | `data.sections.1_couplePersonalDetails` | Full name, DOB, TOB, POB, lat/lon, timezone, `tobChoice`, independent verification |
| 2. Individual Kundali Summary | `data.sections.2_individualKundaliSummary` | Lagna, Moon/Sun signs, Nakshatra+Pada+Lord, Lagnesh, Moon/Venus/Jupiter/Mars/Rahu/Ketu, 7th house & lord, D9 Lagna & D9 planets, current Mahadasha/Antardasha |
| 3. Ashtakoota Guna Milan | `data.sections.3_ashtakootaGunaMilan` | 8 Kootas (1+2+3+4+5+6+7+8=36), method, individual meaning, variance reasons, marital impact |
| 4. Ashtakoota Detailed Analysis | `data.sections.4_ashtakootaDetailedAnalysis` | Groom info, Bride info, mutual compatibility, how calculated, deduction reasons, classical meaning, practical outcome |
| 5. Mangal Dosha Analysis | `data.sections.5_mangalDoshaAnalysis` | Lagna/Moon/Venus checks, Mars house, severity, rules, cancellations, remedies, comparison, final conclusion |
| 6. Nadi Dosha Analysis | `data.sections.6_nadiDoshaAnalysis` | Groom/Bride Nadi, Aadya/Madhya/Antya, present/absent, cause, cancellation rules, exceptions, Nakshatra+Pada check |
| 7. Bhakoot Dosha Analysis | `data.sections.7_bhakootDoshaAnalysis` | Both Moon Rashis, mutual distance, 2/12, 5/9, 6/8 flags, cause, Parihar, Graha Maitri exceptions, final analysis |
| 8. Seventh House Analysis | `data.sections.8_seventhHouseAnalysis` | 7th house sign, occupants, Saptamesh status/house/aspects, benefic/malefic impact, strength, yogas, indications |
| 9. Navamsha Chart Analysis | `data.sections.9_navamshaChartAnalysis` | D9 Lagna, D9 7th/Saptamesh, D9 Venus/Jupiter/Mars, all D9 planets, D1 vs D9, Vargottama, marriage yogas, quality |
| 10. Venus & Jupiter Analysis | `data.sections.10_venusAndJupiterAnalysis` | Rashi, house, strength/state, aspects, love/attraction & traditional family/marriage roles |
| 11. Emotional & Mental | `data.sections.11_emotionalAndMentalCompatibility` | Moon signs/positions, temperament, mental harmony, thinking, anger/restraint, needs, dialogue, understanding |
| 12. Love & Romantic | `data.sections.12_loveAndRomanticCompatibility` | Venus/Mars compatibility, 5th house, attraction, romance, intimacy, expectations, challenges |
| 13. Physical & Personality | `data.sections.13_physicalAndPersonalityCompatibility` | Lagna match, temperament, lifestyle, physical energy, attraction, daily habits, personal space |
| 14. Financial & Wealth | `data.sections.14_financialAndWealthCompatibility` | 2nd/11th houses & lords, Jupiter/Venus, mindset, saving/spending, decisions, joint planning, wealth/business potential |
| 15. Career & Professional | `data.sections.15_careerAndProfessionalCompatibility` | 10th house & lord, career path, job/business, mutual support, relocation/travel, business partnership |
| 16. Family & Domestic Life | `data.sections.16_familyAndDomesticLife` | 4th/2nd house, family atmosphere, stability, duties, in-laws/natal adjustment, domestic challenges |
| 17. Children & Progeny | `data.sections.17_childrenAndProgenyAnalysis` | 5th house/lord, Jupiter, 7th/9th/D9 links, traditional analysis + mandatory non-medical disclaimer |
| 18. Dasha Compatibility | `data.sections.18_dashaCompatibility` | Both active Mahadasha/Antardasha, lord statuses, marriage planet influence, mutual Dasha link, upcoming changes |
| 19. Transit Compatibility | `data.sections.19_transitCompatibility` | Jupiter/Saturn/Rahu-Ketu transits, Moon & 7th house impact, key periods, upcoming opportunities & challenges |
| 20. Kuja / Other Dosha & Yoga | `data.sections.20_kujaOtherDoshaAndYogaAnalysis` | Mangal, Nadi, Bhakoot, Grahan, Kaal Sarp, Shrapit, Pitru Dosha, other marriage yogas, cancellations, auspicious outcomes |
| 21. Overall Compatibility Score | `data.sections.21_overallCompatibilityScore` | 11 categories evaluated individually, separated from 36-Guna score, no pseudo-scientific percentage claims |
| 22. Strengths | `data.sections.22_strengthsOfRelationship` | Positives, complementary yogas, mental/emotional strength, financial/family support, long-term suitability |
| 23. Possible Challenges | `data.sections.23_possibleChallenges` | Temperament/communication/emotional/financial/family gaps, planetary challenges, practical resolution guidance |
| 24. Remedies & Recommendations | `data.sections.24_remediesAndRecommendations` | Remedies, mantras/stotras, charity, spiritual practices, harmony & dialogue guidance + non-coercive disclaimer |
| 25. Final Verdict | `data.sections.25_finalMatchmakingVerdict` | Full synthesis + strict enum (`Highly Compatible`, `Good Compatibility`, `Moderate Compatibility`, `Requires Deeper Consideration`) |
| 26. Technical & References | `data.sections.26_technicalCalculationAndSourceReferences` | Engine version, Ayanamsa, house system, `birthTimeAccuracy`, rules, D1/D9/Dasha/Transit methods, source books, KB & report versions |
