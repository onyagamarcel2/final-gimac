REFERENCE: REQ.AAC.1
CATEGORIE: Authentication and Access Control
EXIGENCE: The Mini App must leverage on the native super app (e.g. Max it) to authenticate Mini app users
INFORMATION_REQUISE:
- Describe how you authenticate your Mini app users.
- In addition please provide captures the state (in terms of data that allow us to distinguish) of a user unauthenticated and then authenticated

---

REFERENCE: REQ.AAC.2
CATEGORIE: Authentication and Access Control
EXIGENCE: The Mini app must confirm all sensitive actions (such as transactions, payments, and account changes) by enforcing a 2-FA validation mechanism (e.g., transactions involving significant amounts, user password updates)
INFORMATION_REQUISE:
- [In the case the Mini app is exposing sensitive actions] Enumerate the sensitive actions of your Mini App.
- In addition please provide a sample of captures for a sensitive customer journey that enforce additional verifications (e.g. a PIN Code)

---

REFERENCE: REQ.AAC.3
CATEGORIE: Authentication and Access Control
EXIGENCE: The Mini app must leverage on the native app to authorize the Mini app users’ requests (targeting a given service/resource)
INFORMATION_REQUISE:
- [In the case the Mini app is exposing and manging multiple user profiles]
- provide the clearance/role matrix and describe how you authorize Mini app users across your application
- Provide a sample of code used to perform the authorization of the Mini app users

---

REFERENCE: REQ.AAC.4
CATEGORIE: Authentication and Access Control
EXIGENCE: The Mini app session token integrity must be checked against Mini app session token issuer (the Native app) at each Mini app user’s requests to prevent bypass
INFORMATION_REQUISE:
- Provide information about the structure of the Mini App session token
- Provide a sample of the Mini app session token

---

REFERENCE: REQ.PRIV.1
CATEGORIE: Privacy
EXIGENCE: The Mini App must always process personal data in a fair, lawful and transparent manner, in line with applicable data privacy laws.
INFORMATION_REQUISE:
- The Mini app Business Owner must commit on this privacy requirement.
- In the case one/multiple 3rd parties are involved in the processing and storage of Orange customers' PII whithin/through 3rd party backend the Business Owner must demonstrates all 3rd parties involved in the processing and storage of Orange customers' PII commited to align on Orange Group (or affiliate-level declination) privacy policies (e.g. Information Security Annex attached to the contract)

---

REFERENCE: REQ.PRIV.2
CATEGORIE: Privacy
EXIGENCE: The Mini app must only process personal data for a specified and lawful purpose. You cannot use the personal data for another purpose unless conditions are met
INFORMATION_REQUISE:
- The Mini app Business Owner must commit on this privacy requirement.
- In the case one/multiple 3rd parties are involved in the processing and storage of Orange customers' PII whithin/through 3rd party backend the Business Owner must demonstrates all 3rd parties involved in the processing and storage of Orange customers' PII commited to align on Orange Group (or affiliate-level declination) privacy policies (e.g. Information Security Annex attached to the contract)

---

REFERENCE: REQ.PRIV.3
CATEGORIE: Privacy
EXIGENCE: The Mini app must only process the personal data which are truly needed to conduct business and nothing more.
INFORMATION_REQUISE:
- Provide the API interface contracts artefact (e.g. swagger/postman format) that lists at least all clients (front-end) API calls.

---

REFERENCE: REQ.PRIV.4
CATEGORIE: Privacy
EXIGENCE: The Mini app must keep personal data up to date, and that necessary measures are in place for correcting and updating inaccurate data.
INFORMATION_REQUISE:
- [In the case the Mini app is storing PII] Please describe the measures/controls implemented to:
- [if you use the PII for a purpose that relies on it remaining current] enable the mini app to keep personal data up to date,
- enable a mini app user to correct inaccurate personal data
- enable a mini app user to update inaccurate personal data

---

REFERENCE: REQ.PRIV.5
CATEGORIE: Privacy
EXIGENCE: The Mini app must keep personal data for no longer than its needed. Personal data shall be securely destroyed after the defined retention period otherwise stated by Mini app subjected law regulation.
INFORMATION_REQUISE:
- [In the case the Mini app is storing PII]
- Please describe the personal data retention policy enforced on databases
- Please describe the procedure to destroy personal data after the defined retention period

---

REFERENCE: REQ.PRIV.6
CATEGORIE: Privacy
EXigence: The Mini app must implement adequate security controls to ensure that personal data is protected against loss, destruction or damage
INFORMATION_REQUISE: The enforcement of all Mini app security requirements will determine the achievement of this section

---

REFERENCE: REQ.PRIV.7
CATEGORIE: Privacy
EXIGENCE: The Mini app must integrate appropriate measures and generate records to be able to demonstrate Mini app privacy compliance (toward the jurisdictional boundary regulator or Orange MEA).
INFORMATION_REQUISE:
- Provide information about tyour logging strategy . Is any action performed log .

---

REFERENCE: REQ.DS.1
CATEGORIE: Data Security
EXIGENCE: The Mini app must protect sensitive data that are stored on the client-side while using wx.setStorageSync/wx.setStorage (mostly done to enable a smooth processing or ease user experience) and the backend storage assets (database, filesystem, …) to prevent unauthorized access
INFORMATION_REQUISE:
- Which protection controls (e.g. hashing/encryption/masquage) is implemented to protect sensitive data stored on the client-side ?

---

REFERENCE: REQ.DS.2
CATEGORIE: Data Security
EXIGENCE: The Mini app must set an expiration timestamp while using ws.setStorage().The Mini app shall using wx.removeStorageSync() to delete data after a defined period or when the app is closed.
INFORMATION_REQUISE:
- If used provide sample of Mini app code (captures) around the integration of wx.setStorage() and wx.removeStorageSync()

---

REFERENCE: REQ.DS.3
CATEGORIE: Data Security
EXIGENCE: The Mini app must protect sensitive data in logs to prevent data leakage.
INFORMATION_REQUISE:
- Provide a sample of Mini app log extraction (application-level)

---

REFERENCE: REQ.DS.4
CATEGORIE: Data Security
EXIGENCE: Unprotected sensitive data (e.g. cleartext MSISDN) must be encrypted before transit to provide an additional layer of security.
INFORMATION_REQUISE:
- [In the case the Mini app is processing sensitive data in cleartext]

---

REFERENCE: REQ.SDT.1
CATEGORIE: Secure Data Transmission
EXIGENCE: The Mini app’s exposed APIs must be designed to only support HTTPS transactions.
INFORMATION_REQUISE:
- Provide the API interface contracts artefact (e.g. swagger/postman format) that lists at least all clients (front-end) API calls.
- Network data flow diagram of the Mini app architecture

---

REFERENCE: REQ.SDT.2
CATEGORIE: Secure Data Transmission
EXIGENCE: The Mini app must enforce HTTPS for all API communications while using wx.request (and related libraries) by using HSTS (HTTP Strict Transport Security) header.
INFORMATION_REQUISE:
- Provide the API interface contracts artefact (e.g. swagger/postman format) that lists at least all clients (front-end) API calls.

---

REFERENCE: REQ.SDT.3
CATEGORIE: Secure Data Transmission
EXIGENCE: The Mini app must only use robust encryption with TLS protocol versions 1.2 or 1.3 to prevent MITM (Man-in-the-Middle) attacks, and disable outdated and insecure TLS versions (<TLS 1.2 and 1.3 like SSL 2.0, SSL 3.0, TLS 1.0, TLS 1.1).
INFORMATION_REQUISE:
- Network data flow diagram of the Mini app architecture

---

REFERENCE: REQ.SDT.4
CATEGORIE: Secure Data Transmission
EXIGENCE: The Mini app must only use secure encryption algorithms (e.g. AES algorithm with 256-bit keys) coupled with a strong key management practices, to secure communications and protect data in transit from unauthorized access or tampering.
INFORMATION_REQUISE:
- Provide details around the implementation of secure algorithms and key length used to secure communications and data in-transit from unauthorized access or tampering

---

REFERENCE: REQ.SDT.5
CATEGORIE: Secure Data Transmission
EXIGENCE: The Mini app must only use of strong, trusted SSL/TLS certificates with robust key algorithm and proper key lengths (e.g., 2048-bit RSA or higher, or ECC certificates) to secure communications.
INFORMATION_REQUISE: (None specified)

---

REFERENCE: REQ.SDT.6
CATEGORIE: Secure Data Transmission
EXIGENCE: The Mini app must update and rotate TLS certificates to maintain trust and protect against eavesdropping threats.
INFORMATION_REQUISE:
- Did you enforced TLS certificates rotation ?

---

REFERENCE: REQ.IOTM.1
CATEGORIE: Input and Output security / Traffic management
EXIGENCE: he Mini app must filter and encode all inputs and outputs to prevent injection attacks (like Cross Site Scripting or XSS, SQL/NoSQL, OS command)
INFORMATION_REQUISE:
- How do you filter and encode all, inputs and outputs to prevent injection attacks ?

---

REFERENCE: REQ.IOTM.2
CATEGORIE: Input and Output security / Traffic management
EXIGENCE: The Mini app passwords for service accounts (including database service accounts and others) must be stored protected in configuration files (refer on the section 7.2 Data Security).
INFORMATION_REQUISE:
- Which protection did you implemented to protect the Mini app passwords for service accounts (including database service accounts and others) . Provide a capture that shows a sample of protected artefact/configuration manifest

---

REFERENCE: REQ.IOTM.3
CATEGORIE: Input and Output security / Traffic management
EXIGENCE: The Mini app must only use of stable, maintained and non-vulnerable versions of libraries/dependencies.
INFORMATION_REQUISE:
- Provide the manifest of Mini app libraries/dependencies and version used

---

REFERENCE: REQ.IOTM.4
CATEGORIE: Input and Output security / Traffic management
EXIGENCE: The Mini app must avoid using JSONP as it exposes the application to XSS (Cross-Site Scripting) attacks.
INFORMATION_REQUISE:
- Provide the API interface contracts artefact (e.g. swagger/postman format) that lists at least all clients (front-end) API calls.

---

REFERENCE: REQ.IOTM.5
CATEGORIE: Input and Output security / Traffic management
EXIGENCE: The Mini app must restrict external/cross access to developed APIs by configuring a strict CORS policy, allowing requests only from trusted sources, such as the mini app domain, via the Access-Control-Allow-Origin header
INFORMATION_REQUISE:
- Provide the API interface contracts artefact (e.g. swagger/postman format) that lists at least all clients (front-end) API calls.

---

REFERENCE: REQ.IOTM.6
CATEGORIE: Input and Output security / Traffic management
EXIGENCE: The Mini app must enforce, when necessary, API request limitations for exposed APIs (e.g. like API throttling, API calling quotas) to add a first fence of defense against brute-force and Denial of service attacks.
INFORMATION_REQUISE:
- Which API request limitations did you enforce to prevent against brute-force and denial of service attacks ?

---

REFERENCE: REQ.PM.1
CATEGORIE: Permission Management and Sensitive APIs
EXIGENCE: The Mini app must only use the sensitive APIs unless when necessary
INFORMATION_REQUISE:
- Provide the list of permissions that will be requested/used by the Mini app

---

REFERENCE: REQ.PM.2
CATEGORIE: Permission Management and Sensitive APIs
EXIGENCE: The Mini app must notify and request user consent before each access to critical data (e.g., GPS location, camera, contacts,).
INFORMATION_REQUISE:
- [Enforced by Default] Is The mini app request the user consent requested before accessing critical data ? Provide a sample of capture of the Mini requesting access to critical data (in the case the Mini App requested sensitive permissions)

---

REFERENCE: REQ.PM.3
CATEGORIE: Permission Management and Sensitive APIs
EXIGENCE: The Mini app must secure the media file handled through the wx.downloadFile and wx.uploadFile APIs.
INFORMATION_REQUISE:
- [In the case your Mini app enable file uploading] Which measure did you implemented to secure file uploading ?
- At least the following should be implemented:
- The size of the media file (should not exceed a given threshold)
- The type of the media file (should align with a predefined/allow list of media dile types)
- The content of the media file that should be exempt of malware

---

REFERENCE: REQ.LOG.1
CATEGORIE: Logging
EXIGENCE: The Mini app must enable logging feature is enabled for successful and failed authentications and also for sensitive actions, such as transactions, payments, and account changes
INFORMATION_REQUISE:
- Provide an extraction of log records for the following events:
- [In the case the Mini app don't leverage on the native app to perform authentication] successful and failed authentication
- Sensitive actions such as :
    - (if applicable) mini app payments
    - (if applicable) mini app user account changes (e.g. profile information update)
    - (if applicable) mini app user password changes

---

REFERENCE: REQ.LOG.2
CATEGORIE: Logging
EXIGENCE: [Only for Orange Mini app] The Mini app logs must be securely transmitted to the Orange MEA log aggregator for the Mini Apps, for which Orange is responsible for security and compliance, ensuring centralized and protected storage for monitoring and incident management
INFORMATION_REQUISE:
- Is the Mini app log record integrated with the MEA-SOC ?

---

REFERENCE: REQ.LOG.3
CATEGORIE: Logging
EXIGENCE: The Mini app logs must be protected against unauthorized access
INFORMATION_REQUISE:
- Which measures are implemented to prevent unauthorized access to log records ?

---

REFERENCE: REQ.EXMU.1
CATEGORIE: Execution Security and Mini Apps Updates
EXIGENCE: The Mini app must be digitally signed (including updates) to ensure integrity and authenticity.
INFORMATION_REQUISE:
- How the Mini app is digitally signed (including updates) to ensure the integrity and authenticity 