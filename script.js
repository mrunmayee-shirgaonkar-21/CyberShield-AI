// CyberShield AI Chatbot Logic

// Accordion Toggle for Topics
function toggleAccordion(header) {
  const item = header.parentElement;
  const isActive = item.classList.contains('active');
  
  // Close all accordions
  document.querySelectorAll('.accordion-item').forEach(el => {
    el.classList.remove('active');
    el.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
  });
  
  if (!isActive) {
    item.classList.add('active');
    header.setAttribute('aria-expanded', 'true');
  }
}

// Responsive Sidebar Toggle
function toggleSidebar() {
  const sidebar = document.getElementById('app-sidebar');
  sidebar.classList.toggle('active');
}

// Chat Messages Array
let messageHistory = [];

// Initialize Chat on DOM Load
document.addEventListener('DOMContentLoaded', () => {
  sendInitialGreeting();
  setupQuiz();
});

// Send Initial Greeting Message
function sendInitialGreeting() {
  const initialGreeting = `Hello! 👋

Welcome to CyberShield AI.

I can help you:
🔒 Stay safe online
🎣 Detect phishing scams
💳 Avoid banking and UPI fraud
🛡 Improve password security
⚖ Learn cyber laws and digital rights
🚨 Understand cybercrime reporting

How can I assist you today?`;

  appendBotMessage(initialGreeting, "Welcome to CyberShield AI");
}

// Append User Message to Chat
function appendUserMessage(text) {
  messageHistory.push({ role: "User", text: text, timestamp: new Date().toLocaleTimeString() });
  const chatContainer = document.getElementById('chat-messages-container');
  
  const containerDiv = document.createElement('div');
  containerDiv.classList.add('chat-bubble-container', 'user');
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.classList.add('chat-bubble');
  bubbleDiv.textContent = text;
  
  containerDiv.appendChild(bubbleDiv);
  chatContainer.appendChild(containerDiv);
  
  // Scroll to bottom
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Format Bot Message into Structured UI
function formatBotResponse(data) {
  if (typeof data === 'string') {
    return `<p>${data.replace(/\n/g, '<br>')}</p>`;
  }

  const { title, explanation, whyItMatters, safetyTips, actionableRec } = data;
  
  let tipsHTML = '';
  safetyTips.forEach(tip => {
    tipsHTML += `<li>${tip}</li>`;
  });

  return `
    <div class="bot-response-content">
      <h3>🛡️ ${title}</h3>
      
      <div class="response-section">
        <span class="section-label"><i class="fa-solid fa-circle-info"></i> Explanation</span>
        <p>${explanation}</p>
      </div>
      
      <div class="response-section">
        <span class="section-label why"><i class="fa-solid fa-circle-question"></i> Why It Matters</span>
        <p>${whyItMatters}</p>
      </div>
      
      <div class="response-section">
        <span class="section-label safety"><i class="fa-solid fa-shield-halved"></i> Safety Tips</span>
        <ul>
          ${tipsHTML}
        </ul>
      </div>
      
      <div class="response-section">
        <span class="section-label action"><i class="fa-solid fa-circle-check"></i> Actionable Recommendation</span>
        <div class="action-card">
          <p>${actionableRec}</p>
        </div>
      </div>
    </div>
  `;
}

// Append Bot Message to Chat
function appendBotMessage(data, customTitle = "") {
  let botText = "";
  if (typeof data === 'string') {
    botText = data;
  } else {
    botText = `🛡️ ${data.title}\n\nExplanation: ${data.explanation}\n\nWhy It Matters: ${data.whyItMatters}\n\nSafety Tips:\n` + data.safetyTips.map(t => `- ${t}`).join('\n') + `\n\nActionable Recommendation: ${data.actionableRec}`;
  }
  messageHistory.push({ role: "CyberShield AI", text: botText, timestamp: new Date().toLocaleTimeString() });

  const chatContainer = document.getElementById('chat-messages-container');
  
  const containerDiv = document.createElement('div');
  containerDiv.classList.add('chat-bubble-container', 'bot');
  
  // Bot icon/avatar
  const avatarDiv = document.createElement('div');
  avatarDiv.classList.add('bot-avatar');
  avatarDiv.innerHTML = `<i class="fa-solid fa-user-astronaut"></i>`;
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.classList.add('chat-bubble');
  
  bubbleDiv.innerHTML = formatBotResponse(data);
  
  containerDiv.appendChild(avatarDiv);
  containerDiv.appendChild(bubbleDiv);
  chatContainer.appendChild(containerDiv);
  
  // Scroll to bottom
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Show Typing Indicator
function showTypingIndicator() {
  const chatContainer = document.getElementById('chat-messages-container');
  
  const containerDiv = document.createElement('div');
  containerDiv.classList.add('chat-bubble-container', 'bot', 'typing-indicator-wrapper');
  
  const avatarDiv = document.createElement('div');
  avatarDiv.classList.add('bot-avatar');
  avatarDiv.innerHTML = `<i class="fa-solid fa-user-astronaut"></i>`;
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.classList.add('chat-bubble', 'typing-bubble');
  bubbleDiv.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;
  
  containerDiv.appendChild(avatarDiv);
  containerDiv.appendChild(bubbleDiv);
  chatContainer.appendChild(containerDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Remove Typing Indicator
function removeTypingIndicator() {
  const indicators = document.querySelectorAll('.typing-indicator-wrapper');
  indicators.forEach(el => el.remove());
}

// Clear Chat History
function clearChat() {
  if (confirm("Are you sure you want to clear the chat history?")) {
    const chatContainer = document.getElementById('chat-messages-container');
    chatContainer.innerHTML = '';
    sendInitialGreeting();
  }
}

// Voice Input Integration
let recognition;
let isListening = false;

function toggleVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
    return;
  }

  const voiceBtn = document.getElementById('voice-input-btn');
  const chatInput = document.getElementById('chat-input');

  if (!isListening) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; // Set to Indian English
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      voiceBtn.classList.add('active');
      chatInput.placeholder = "Listening... Speak now...";
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      stopListening();
    };

    recognition.onend = () => {
      stopListening();
    };

    recognition.onresult = (event) => {
      const speechResult = event.results[0][0].transcript;
      chatInput.value = speechResult;
      // Auto-submit
      const form = document.getElementById('chat-form');
      handleChatSubmit(new Event('submit'));
    };

    recognition.start();
  } else {
    recognition.stop();
  }
}

function stopListening() {
  isListening = false;
  const voiceBtn = document.getElementById('voice-input-btn');
  const chatInput = document.getElementById('chat-input');
  voiceBtn.classList.remove('active');
  chatInput.placeholder = "Type a cybersecurity question, law, or threat...";
}

// Intent Map Knowledgebase
const knowledgeBase = [
  {
    keywords: ['famous cyber crime', 'famous cybercrime', 'biggest cyber scam', 'famous cyber crime in india', 'famous cybercrime in india', 'biggest cyber attack in india'],
    response: {
      title: "Famous Cyber Crimes in India",
      explanation: "India has witnessed several historic cyber incidents: <br>1. <strong>The Cosmos Bank Cyber Attack (2018):</strong> Hackers targeted the Pune-based bank, bypassing authorization systems to complete over 14,000 fraudulent ATM transactions across 28 countries, stealing Rs 94.42 crore.<br>2. <strong>Union Bank of India Heist (2016):</strong> Hackers used a phishing email to compromise credentials and initiate a transaction of $171 million. Fortunately, the bank reacted quickly to block and retrieve the funds.<br>3. <strong>Pune Citibank MphasiS Scam (2005):</strong> Call center employees stole personal identification numbers (PINs) and passwords from US Citibank customers, illegally withdrawing $350,000.",
      whyItMatters: "These major crimes led to stricter banking firewalls, multi-factor authentication mandates, and the strengthening of Indian cyber forensic capabilities.",
      safetyTips: [
        "Never share sensitive bank login credentials or passwords over email or chat.",
        "Always enable multi-factor authentication (MFA) on all financial portals.",
        "Verify standard bank communication addresses; legitimate banks will never email you file attachments containing code (.exe, .zip)."
      ],
      actionableRec: "Report massive financial breaches immediately to your bank's nodal officer and the national helpline at 1930."
    }
  },
  {
    keywords: ['real life incident', 'incident', 'case study', 'real story', 'scam story', 'real-life incident'],
    response: {
      title: "Real-Life Cyber Scam Incidents in India",
      explanation: "There are many documented incidents of cyber scams in India. A prominent example is a retired professional in Noida who lost Rs 80 lakh in a 'Digital Arrest' scam. Scammers called him posing as CBI officers over Skype, accused him of money laundering, held him under continuous video surveillance for 48 hours, and coerced him into transferring his savings. In another case, a Bengaluru student lost Rs 1.5 lakh to a fake part-time Telegram job scam where they were asked to pay deposits to release their 'earned likes commission'.",
      whyItMatters: "Hearing real stories highlights how scammers use psychological pressure (panic, isolation) to exploit victims.",
      safetyTips: [
        "Be aware of how scams unfold in the real world: scammers will isolate you and create extreme urgency.",
        "Always cross-check claims with family members or friends before making any financial decisions.",
        "No agency will ever ask you to keep a call active for hours or demand money to clear your name."
      ],
      actionableRec: "If you or anyone you know is targeted in a similar real-life scam, report it immediately to the national helpline at 1930."
    }
  },
  {
    keywords: ['latest cyber scams', 'cyber scams in india', 'latest scams', 'current scams', 'cyber scams going in india', 'scams going in india', 'latest cyber scams going in india'],
    response: {
      title: "Latest Cyber Scams in India (2026)",
      explanation: "India is currently witnessing a rise in highly sophisticated cyber scams. The most prominent ones include: <br>1. <strong>Digital Arrest Scams:</strong> Extortion by posing as CBI/Customs/Police officers via video calls.<br>2. <strong>AI Voice Cloning & Deepfake Scams:</strong> Imitating family members' voices/faces to request emergency money.<br>3. <strong>Part-Time Job / WFH Scams:</strong> Luring users with easy tasks (like liking YouTube videos) and demanding deposits.<br>4. <strong>UPI and QR Code Frauds:</strong> Tricking users into entering PINs/scanning QR codes to receive money.",
      whyItMatters: "These scams exploit fear, panic, or greed, bypassing technical defenses by manipulating human psychology.",
      safetyTips: [
        "No official agency will ever place you under 'digital arrest' or demand funds over WhatsApp/Skype video calls.",
        "Always verify emergency requests from family members by calling them back on their saved contact number.",
        "Never pay money to secure a job or withdraw commissions.",
        "Remember: You enter your UPI PIN only to send money, never to receive it."
      ],
      actionableRec: "Immediately report any scam on the National Cyber Crime Portal at www.cybercrime.gov.in or call the toll-free national helpline at 1930."
    }
  },
  {
    keywords: ['otp', 'one time password', 'interaction 1', 'someone asked for my otp', 'share otp', 'otp scam'],
    response: {
      title: "One-Time Password (OTP) Scam Prevention",
      explanation: "An OTP scam occurs when cybercriminals call or message you posing as bank executives, utility providers, or mobile operators. They create a sense of urgency, claiming your account is blocked or you won a prize, and trick you into reading out the OTP sent to your phone.",
      whyItMatters: "OTPs are the final line of defense protecting your bank accounts, digital wallets, and personal profiles. Sharing an OTP gives attackers instant authorization to transfer funds, change passwords, and lock you out of your own accounts.",
      safetyTips: [
        "Never share an OTP with anyone, including individuals claiming to be bank employees or police officers.",
        "Reputable organizations, banks, and payment firms will NEVER call or text you to ask for your OTP.",
        "Always read the full SMS text accompanying an OTP. Check if it says 'debiting Rs...' or 'initiating password reset'.",
        "Enable biometric locking or secure screens on your phone notification settings so OTPs are not visible on a locked screen."
      ],
      actionableRec: "If someone calls asking for your OTP, hang up immediately. If you already shared it, lock your debit/credit card through your banking app and change all login credentials."
    }
  },
  {
    keywords: ['phishing', 'email', 'interaction 2', 'how do i know if an email is phishing', 'fake link', 'suspicious link', 'phishing email', 'how to detect phishing'],
    response: {
      title: "Phishing Attack Identification",
      explanation: "Phishing is a deceptive method where attackers send emails, texts, or social media links that mimic trusted brands (like Netflix, PayPal, DHL, or government agencies). They lure you into inputting your passwords, credit card numbers, or downloading harmful files.",
      whyItMatters: "Clicking a phishing link can install spyware that logs your keystrokes, steal your credentials, or compromise your entire computer network.",
      safetyTips: [
        "Look for mismatched domain names: check if the sender's address matches the company's official domain (e.g., support@paypa1-security.com instead of support@paypal.com).",
        "Watch out for urgent or threatening tones ('Your account will be suspended in 24 hours!').",
        "Look for generic greeting names like 'Dear Customer' instead of your actual name.",
        "Check for grammatical errors, blurry logos, and unusual requests for sensitive details."
      ],
      actionableRec: "Never click suspicious links. Instead, manually search the official company website or use a bookmark to log in safely."
    }
  },
  {
    keywords: ['dpdp', 'data protection', 'interaction 3', 'what is the dpdp act', 'digital personal data', 'privacy rights', 'dpdp act 2023'],
    response: {
      title: "Digital Personal Data Protection (DPDP) Act 2023",
      explanation: "The DPDP Act 2023 is India's core legal framework regulating the processing of digital personal data. It establishes that companies must respect individuals' rights to privacy while collecting data for lawful business objectives.",
      whyItMatters: "It prevents companies from collecting, selling, or utilizing your private details without your clear, affirmative consent. It holds corporations accountable for data breaches with heavy penalties.",
      safetyTips: [
        "Right to Consent: Companies must ask for explicit, clear consent and explain what data they collect and why.",
        "Right to Correction & Erasure: You have the right to request companies to correct, update, or completely delete your data.",
        "Right to Grievance Redressal: Organizations must address your privacy concerns, and you can escalate issues to the Data Protection Board of India.",
        "Only grant mobile apps permissions (like Contacts, Location, Camera) that are strictly necessary for their function."
      ],
      actionableRec: "Do not blindly accept all 'cookies' or 'data sharing agreements' on websites. Customize permissions to only allow essential functional tracking."
    }
  },
  {
    keywords: ['harass', 'stalk', 'bully', 'harassment', 'interaction 4', 'i am being harassed online', 'cyberstalking', 'online safety for women', 'online harassment'],
    response: {
      title: "Online Harassment & Cyberstalking Response",
      explanation: "Online harassment and cyberstalking involve using electronic channels (social media, emails, messaging services) to send abusive, threatening, or unsolicited content. Scammers or stalkers may also track your digital footprints and locations.",
      whyItMatters: "Stalking and online bullying violate your fundamental right to privacy, lead to severe mental anxiety, and can escalate into physical danger or defamation.",
      safetyTips: [
        "Do not engage: Avoid replying to the harasser. Block their numbers and accounts on all platforms immediately.",
        "Preserve evidence: Capture clear screenshots of profiles, messages, emails, caller logs, and website URLs.",
        "Lock down accounts: Set all social media profiles to private and restrict who can tag you or send messages.",
        "Indian laws protect you: Sections 354D (Stalking) and 509 (Insulting modesty of a woman) of the Indian Penal Code (now BNS) apply to cyber harassments."
      ],
      actionableRec: "Report the incident on the National Cyber Crime Reporting Portal (cybercrime.gov.in) under the 'Report Crime Against Women/Children' category."
    }
  },
  {
    keywords: ['bank call', 'suspicious bank call', 'father', 'interaction 5', 'my father got a suspicious bank call', 'vishing', 'suspicious call', 'suspicious banking call', 'banking call'],
    response: {
      title: "Suspicious Banking Call (Vishing) Detection",
      explanation: "Voice Phishing (Vishing) is when scammers call pretending to be bank executives, KYC verification officers, or lottery agents. They use caller-ID spoofing to make the call look authentic and urge you to share personal or banking details.",
      whyItMatters: "Vishing calls bypass firewall security by targeting human psychology. Panic causes victims to share card details (CVV/PIN) or OTPs, resulting in instantaneous financial theft.",
      safetyTips: [
        "Verify credentials: If a caller claims there's an emergency with your account, hang up and call the official bank number printed on your physical card.",
        "Beware of screen-sharing: Never download remote desktop apps (like AnyDesk, TeamViewer, RustDesk) at the request of a caller.",
        "No bank ever asks for sensitive keys: Banks will never call to request your CVV, PIN, password, or security answers.",
        "Avoid dialer codes: Do not input codes like *21* or *401* on your phone if told by a caller; they redirect your calls and SMS to the scammer."
      ],
      actionableRec: "Inform your family members, especially senior citizens, to immediately end any call that demands banking details or calls from unknown numbers asking for 'urgent verification'."
    }
  },
  {
    keywords: ['report cybercrime', 'how do i report cybercrime in india', 'interaction 6', 'file complaint', 'cyber cell', 'portal', 'how to report cybercrime', 'reporting cybercrime'],
    response: {
      title: "Reporting Cybercrime in India",
      explanation: "If you are a victim of financial fraud, cyberstalking, or data theft, you can report the incident directly to the Government of India's official cyber channels. This involves the national toll-free helpline and the online reporting portal.",
      whyItMatters: "Reporting financial cybercrimes in the first 2 hours ('Golden Hour') allows banks to block the transaction route and freeze stolen funds before the criminal withdraws them.",
      safetyTips: [
        "Call 1930: This is the National Cyber Crime toll-free helpline. Speak to the operator and provide the transaction details immediately.",
        "Use the Web Portal: Visit www.cybercrime.gov.in and file a complaint. You can report anonymously if dealing with women/child safety issues.",
        "Prepare evidence: Keep transaction IDs, bank statements, screenshots of chat histories, and email header copies ready for the report.",
        "Jurisdiction-free reporting: You can report cybercrime in any cyber cell in India; they are legally bound to register it."
      ],
      actionableRec: "Dial 1930 within the first hour of financial fraud and request an immediate chargeback request to lock the funds."
    }
  },
  {
    keywords: ['password security', 'password', 'strong password', 'admin123', 'protect password'],
    response: {
      title: "Password Security & Hygiene",
      explanation: "Password security focuses on creating and managing highly complex credentials for each online account. This prevents credential stuffing (where hackers use leaked passwords to unlock other services) and dictionary attacks.",
      whyItMatters: "Weak passwords (like 'admin123', 'password', or birthdays) are cracked in seconds by automated hacking tools. Using the same password across multiple sites amplifies data breach risks.",
      safetyTips: [
        "Length matters: Ensure passwords are at least 12-16 characters long.",
        "Mix characters: Combine uppercase letters, lowercase letters, numbers, and special symbols (e.g., @, #, $, !).",
        "Unique credentials: Never reuse passwords. The password for your bank must differ from your social media.",
        "Two-Factor Authentication (2FA): Always enable 2FA/MFA on important accounts so a leaked password alone is insufficient for login."
      ],
      actionableRec: "Change your critical passwords today and use a secure, reputable password manager to generate and store them."
    }
  },
  {
    keywords: ['safe browsing', 'browsing security', 'public wifi', 'http', 'https'],
    response: {
      title: "Safe Browsing Habits",
      explanation: "Safe browsing means staying alert while surfing the web. It involves checking website security, avoiding untrustworthy links, and restricting connections over public, unsecured Wi-Fi networks.",
      whyItMatters: "Malicious websites can run scripts that automatically download malware onto your device ('drive-by downloads') or intercept data sent over unsecured networks.",
      safetyTips: [
        "Check HTTPS: Make sure the URL starts with 'https://' and shows a secure padlock icon in the address bar.",
        "Avoid public Wi-Fi for finances: Never log into bank accounts or input credit card info while connected to public coffee shop/airport Wi-Fi.",
        "Keep systems updated: Frequently update your web browser, browser extensions, and operating system to patch security gaps.",
        "Avoid suspicious downloads: Do not click pop-ups claiming 'Your flash player is outdated' or 'You have a virus. Click here to clean.'"
      ],
      actionableRec: "Install a reputable ad-blocker extension and use a Virtual Private Network (VPN) when logging onto public Wi-Fi."
    }
  },
  {
    keywords: ['social media privacy', 'social media', 'privacy protection', 'privacy settings'],
    response: {
      title: "Social Media Privacy Management",
      explanation: "Social media privacy refers to locking down settings on platforms (like Instagram, Facebook, LinkedIn) to control what information you share, who can view your posts, and who can message you.",
      whyItMatters: "Over-sharing details (like check-ins, home addresses, phone numbers, or kids' schools) provides scammers with data to engineer highly convincing phishing attacks or stalk you.",
      safetyTips: [
        "Audit profiles: Set accounts to 'Private' so only approved followers can see your activities.",
        "Restrict location tagging: Avoid posting real-time location check-ins. Wait until you have left the location to share photos.",
        "Be wary of unknown requests: Do not accept connection requests from strangers or profiles that look newly created.",
        "Limit personal info: Remove your email address, phone number, and birth year from public visibility on your profile pages."
      ],
      actionableRec: "Conduct a 'Privacy Checkup' in your Instagram/Facebook settings today and disable 'friend-of-friends' messaging permissions."
    }
  },
  {
    keywords: ['upi fraud', 'upi', 'gpay', 'phonepe', 'qr code', 'upi scam'],
    response: {
      title: "UPI (Unified Payments Interface) Scam Awareness",
      explanation: "UPI fraud involves manipulating payment requests on apps like Google Pay, PhonePe, or BHIM. Fraudsters send 'Collect Requests' disguised as refunds, cashback rewards, or buyers wanting to transfer money to you.",
      whyItMatters: "UPI transactions are processed instantly and are highly difficult to reverse once authorized by entering your security PIN.",
      safetyTips: [
        "PIN rule: You enter your UPI PIN ONLY to send/debit money, NEVER to receive money.",
        "Verify recipient: Verify the exact name of the recipient in your app before clicking 'Pay'.",
        "Scan scams: Be highly suspicious of QR codes sent to you claiming 'Scan this to receive cash prize'.",
        "Reject requests: Ignore or reject unexpected request-to-pay notifications on your payment apps."
      ],
      actionableRec: "Set a daily transfer limit in your UPI app settings to restrict potential transaction losses in case of fraud."
    }
  },
  {
    keywords: ['job scam', 'fake job', 'part time job', 'telegram job', 'youtube likes job', 'fake job scam'],
    response: {
      title: "Fake Job & Work-From-Home Scams",
      explanation: "These scams lure job seekers with advertisements for high-paying, simple part-time tasks (like liking YouTube videos or rating hotels). Scammers pay small sums initially to gain trust, then demand 'security deposits' or 'investments' to unlock higher tiers.",
      whyItMatters: "Once you invest large amounts, the scammers freeze your platform account, block you on WhatsApp/Telegram, and disappear with your money.",
      safetyTips: [
        "No paying to work: Legitimate employers will never charge you registration fees, software charges, or security deposits.",
        "Too good to be true: If a job offers thousands of rupees for 1 hour of liking videos, it is a scam.",
        "Verify contact: Cross-check the HR representative's identity through official company channels, not just Telegram.",
        "Protect personal ID: Do not share photos of your Aadhaar card or PAN card with unverified online recruiters."
      ],
      actionableRec: "If a job requires you to deposit funds to withdraw 'earned commission', stop communication immediately and block the contact."
    }
  },
  {
    keywords: ['it act 2000', 'it act', 'information technology act', 'cyber law'],
    response: {
      title: "Information Technology (IT) Act 2000",
      explanation: "The IT Act 2000 is India's primary legislation for cyber crimes and digital trade. It establishes the legal status of digital documents and specifies punishments for various offenses committed via computer systems.",
      whyItMatters: "It provides the legal basis to arrest and prosecute cybercriminals for offenses like hacking, identity theft, data breaches, and online harassment.",
      safetyTips: [
        "Section 66C: Punishes identity theft (stealing passwords, electronic signatures) with up to 3 years imprisonment.",
        "Section 66D: Covers cheating by impersonation using computer networks (e.g., fake banking calls).",
        "Section 66E: Protects privacy rights, penalizing capturing/sharing intimate photos without consent.",
        "Section 67: Mandates punishment for publishing obscene or sexually explicit content online."
      ],
      actionableRec: "Reference Sections 66C and 66D of the IT Act when filing complaints regarding financial fraud or identity theft."
    }
  },
  {
    keywords: ['child safety', 'child online safety', 'parent zone', 'parental controls', 'gaming risks', 'gaming', 'cyberbullying'],
    response: {
      title: "Child Online Safety Guide",
      explanation: "Child online safety involves protecting young children and teenagers from cyberbullies, digital addiction, inappropriate adult materials, and online predators who target minors through multiplayer games and social networks.",
      whyItMatters: "Children are highly vulnerable to cyber threats due to curiosity and lack of risk awareness. Exposure to online abuse can have lasting psychological impacts.",
      safetyTips: [
        "Setup Parental Controls: Use safe search filters and parental monitoring apps (like Google Family Link) to manage screen-time and block adult websites.",
        "Device placement: Keep computer screens in shared family rooms instead of children's bedrooms.",
        "Private details: Teach children to never share their school names, real names, home address, or photos with online gaming friends.",
        "Open dialogue: Encourage children to talk to you if they see something online that makes them feel scared, sad, or uncomfortable."
      ],
      actionableRec: "Enable 'SafeSearch' in Google settings and set strict privacy limits on gaming accounts used by your children."
    }
  },
  {
    keywords: ['senior citizen', 'banking fraud senior', 'fake call senior', 'elderly safety', 'banking frauds', 'banking fraud', 'fake calls', 'fake call', 'investment scams', 'investment'],
    response: {
      title: "Senior Citizen Cyber Safety",
      explanation: "Senior citizens are often targeted by cybercriminals because they may be less familiar with modern digital safety standards. Scammers use techniques like fake tech support warnings, banking emergencies, and fake investment schemes to steal their savings.",
      whyItMatters: "Seniors are highly susceptible to losing their pension funds or life savings to high-pressure tactics used by scammers.",
      safetyTips: [
        "Verify before paying: Always check with a younger family member before making online payments or transfers.",
        "Ignore pop-up warnings: If a computer screen flashes 'VIRUS FOUND! CALL SUPPORT NOW!', ignore it. This is a common fake tech support scam.",
        "Caller verification: Never answer personal questions or provide card numbers to callers claiming to represent banks or insurers.",
        "Keep bank contacts close: Save the official bank helpline numbers in your phone contact list for easy verification."
      ],
      actionableRec: "Set up SMS alerts for transactions on a trusted family member's phone as well, to monitor financial activities."
    }
  },
  {
    keywords: ['digital arrest', 'arrest scam', 'cbi call', 'police call video', 'fake police'],
    response: {
      title: "Digital Arrest Scam Prevention",
      explanation: "A digital arrest scam is a form of cyber extortion where scammers pose as law enforcement officers (CBI, Customs, Police, or ED) over video calls. They claim that an illegal package or money laundering case is linked to your ID, and put you under a fake 'digital arrest' by demanding you stay online under camera surveillance.",
      whyItMatters: "Fraudsters use mock offices and uniforms to terrorize victims, isolating them to prevent consultations with family. Under immense panic, victims transfer large sums for 'verification' or 'bail', which are instantly drained.",
      safetyTips: [
        "Real law enforcement agencies will NEVER contact you via WhatsApp or Skype video calls.",
        "There is no legal concept called 'digital arrest'. Officials cannot arrest or hold you virtual captive over a phone call.",
        "Never transfer money to any bank account for 'clearance' or 'verification' during an unsolicited call.",
        "If threatened with arrest online, immediately cut the call and call your local police cell."
      ],
      actionableRec: "Hang up immediately if called by someone threatening arrest over video call. Block their profiles and dial 1930 to report them."
    }
  },
  {
    keywords: ['ransomware', 'locked files', 'encrypt files', 'ransom'],
    response: {
      title: "Ransomware Prevention & Recovery",
      explanation: "Ransomware is malicious software that encrypts your personal files, locking you out of your data. The hackers demand a ransom payment, usually in cryptocurrency, to provide the decryption key.",
      whyItMatters: "Ransomware can permanently destroy access to family photos, business databases, or critical academic projects. Paying the ransom does not guarantee they will actually unlock your files.",
      safetyTips: [
        "Regularly back up files to an external hard drive or secure cloud storage.",
        "Disconnect backup drives from the computer when not in use to prevent malware spreading to them.",
        "Keep your antivirus database and operating system security updates active.",
        "Do not download files from unauthorized sites or click email links from unverified sources."
      ],
      actionableRec: "Configure automated weekly backups to an offline storage media so you can restore files without paying extortionists."
    }
  },
  {
    keywords: ['malware', 'virus', 'spyware', 'trojan', 'infected phone', 'phone virus'],
    response: {
      title: "Malware & Spyware Awareness",
      explanation: "Malware refers to any malicious software (like viruses, spyware, and Trojans) designed to infect, monitor, or steal information from your computer or smartphone without consent.",
      whyItMatters: "Spyware runs silently in the background, logging credentials, reading SMS OTPs, accessing cameras, and transferring financial details to hackers.",
      safetyTips: [
        "Only install apps from official stores (Google Play Store or Apple App Store).",
        "Review mobile app permissions carefully; do not give calculator apps access to contacts or location.",
        "Install a trusted antivirus and run automated scans weekly.",
        "Avoid connecting untrusted USB drives to your system."
      ],
      actionableRec: "Run a full scan with a trusted antivirus scanner and audit recently installed apps to disable suspicious background processes."
    }
  },
  {
    keywords: ['identity theft', 'stolen identity', 'fake profile', 'impersonation'],
    response: {
      title: "Identity Theft Protection",
      explanation: "Identity theft happens when cybercriminals steal personal information—like Aadhaar cards, PAN cards, photographs, or credentials—to open fraudulent bank accounts, secure loans, or run fake social profiles in your name.",
      whyItMatters: "Identity theft can ruin your credit score, lead to serious legal troubles, and tarnish your personal reputation because crimes are committed under your name.",
      safetyTips: [
        "Never post high-resolution photos of official documents online or on social media.",
        "Use a 'Masked Aadhaar' where only the last four digits are visible when sharing ID.",
        "Monitor your credit report regularly for unauthorized credit inquiries.",
        "Enable biometric locking for Aadhaar cards through the official UIDAI portal."
      ],
      actionableRec: "Log onto the UIDAI portal and lock your Aadhaar biometrics to prevent unauthorized identity authentications."
    }
  },
  {
    keywords: ['deepfake', 'ai fraud', 'voice cloning', 'fake video', 'face swap'],
    response: {
      title: "Deepfakes & AI-Generated Fraud",
      explanation: "Deepfakes use artificial intelligence to modify or generate realistic video and audio. In AI fraud, criminals clone a relative's voice or face (from social media clips) and contact family members pretending to be in an emergency, demanding urgent cash.",
      whyItMatters: "AI-cloned voices are almost indistinguishable from real family members, causing victims to immediately transfer money without verification under extreme emotional panic.",
      safetyTips: [
        "Always call your relative back on their known, personal phone number to confirm the emergency.",
        "Create a 'family passcode' or secret word to verify identities in emergency calls.",
        "Watch for deepfake video glitches: odd blinking rates, blurry mouth movements, or audio mismatches.",
        "Avoid sharing clean, high-quality audio files of your voice on open, public platforms."
      ],
      actionableRec: "If a family member calls from an unknown number requesting urgent funds, hang up and dial their saved mobile number directly."
    }
  },
  {
    keywords: ['juice jacking', 'public charger', 'charging port scam', 'usb charging'],
    response: {
      title: "Juice Jacking Prevention",
      explanation: "Juice jacking is a hardware attack where cybercriminals compromise public USB charging stations (at airports, cafes, or metro stations) to install malware or steal private data from connected mobile devices.",
      whyItMatters: "Because USB cables carry both power and data, compromised charging ports can access your phone’s memory, cloning photos, cookies, and stored logins.",
      safetyTips: [
        "Avoid plugging directly into USB slots in public places; use standard AC wall sockets.",
        "Carry your own wall adapter plug and portable power bank.",
        "Use a 'USB Data Blocker' which disconnects data pins while letting power pass.",
        "Select 'Charge Only' or 'Don't Trust' if prompted when plugging in your device."
      ],
      actionableRec: "Invest in a USB Data Blocker adapter and use it whenever charging your phone at public stations."
    }
  },
  {
    keywords: ['qr code', 'scan qr', 'qr scam', 'receive money qr'],
    response: {
      title: "QR Code Scam Awareness",
      explanation: "A QR code scam occurs when fraud buyers on platforms like OLX or callers claim they are sending you money. They send a QR code via WhatsApp and ask you to scan it to 'receive' the payment.",
      whyItMatters: "Scanning a QR code and entering your UPI PIN is ONLY done to AUTHORIZE A DEBIT. Scammers exploit this confusion to instantly pull money out of your account.",
      safetyTips: [
        "You NEVER need to scan a QR code or enter your PIN to receive a payment.",
        "Always read the screen of your payment app before entering your security PIN.",
        "Refuse to scan any QR code sent by unknown online buyers.",
        "Verify payment status in your bank account statement directly rather than trusting SMS receipts."
      ],
      actionableRec: "If someone tells you to scan a QR code or input your UPI PIN to receive money, stop talking and block them immediately."
    }
  },
  {
    keywords: ['shopping scam', 'fake website', 'fake store', 'cheap iphone', 'online shopping scam'],
    response: {
      title: "Online Shopping Scam Prevention",
      explanation: "Shopping scams involve fake websites or social ads offering heavy discounts on popular items (like luxury items or electronics). Once payment is received, they ship cheap items, brick packages, or stop communication.",
      whyItMatters: "Victims lose their funds and compromise their credit card credentials, leading to future unauthorized charges on dark web markets.",
      safetyTips: [
        "Check URLs for spelling variations (e.g., adidass-online.com instead of adidas.com).",
        "Be extremely suspicious of ads offering popular smartphones or gadgets at 8% of retail prices.",
        "Search online reviews and look for contact phone numbers and physical addresses on the website.",
        "Prefer Cash on Delivery (COD) when shopping from newly discovered online merchants."
      ],
      actionableRec: "Only shop from verified platforms and pay using credit cards (not debit cards) for better fraud protection and chargeback disputes."
    }
  },
  {
    keywords: ['social engineering', 'manipulation', 'psychological trick', 'trust scam'],
    response: {
      title: "Social Engineering Awareness",
      explanation: "Social engineering is the practice of manipulating individuals into performing actions or sharing confidential data. Rather than exploiting code bugs, attackers exploit human trust, curiosity, or fear.",
      whyItMatters: "No antivirus or firewall can defend against social engineering if a user willingly gives away passwords or accesses a scam link due to psychological trickery.",
      safetyTips: [
        "Slow down and verify the identity of the sender before transferring money, even if it looks like your boss.",
        "Be extremely suspicious of urgent, high-pressure emails or messages.",
        "Avoid opening attachments or clicking links in unsolicited communications.",
        "Keep personal details private to prevent hackers from crafting personalized scams."
      ],
      actionableRec: "Always follow a 'trust but verify' policy by cross-checking urgent requests via a secondary communication channel."
    }
  }
];

let isEmergencyMode = false;

// Handle User Input Submission
function handleChatSubmit(event) {
  event.preventDefault();
  
  const chatInput = document.getElementById('chat-input');
  const queryText = chatInput.value.trim();
  
  if (!queryText) return;
  
  // Append user message
  appendUserMessage(queryText);
  chatInput.value = '';
  
  // Show typing indicator and calculate response
  showTypingIndicator();
  
  setTimeout(() => {
    removeTypingIndicator();
    if (isEmergencyMode) {
      fetchEmergencyResponse(queryText);
    } else {
      processQuery(queryText);
    }
  }, 1000 + Math.random() * 800); // Natural response delay
}


// Process Query & Match Intents
function processQuery(query) {
  const normalizedQuery = query.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"");
  
  let bestMatch = null;
  let maxKeywordMatches = 0;
  
  for (const item of knowledgeBase) {
    let matchCount = 0;
    for (const keyword of item.keywords) {
      if (normalizedQuery.includes(keyword)) {
        matchCount++;
      }
    }
    if (matchCount > maxKeywordMatches) {
      maxKeywordMatches = matchCount;
      bestMatch = item;
    }
  }
  
  if (maxKeywordMatches > 0 && bestMatch) {
    appendBotMessage(bestMatch.response);
  } else {
    // Hybrid Fallback: If keywords don't match, send to RAG Backend
    fetchRAGResponse(query);
  }
}

// Fetch response from RAG Backend (Hybrid Approach with Streaming)
async function fetchRAGResponse(query) {
  const chatContainer = document.getElementById('chat-messages-container');
  
  // Create empty bot bubble for streaming text
  const containerDiv = document.createElement('div');
  containerDiv.classList.add('chat-bubble-container', 'bot');
  
  const avatarDiv = document.createElement('div');
  avatarDiv.classList.add('bot-avatar');
  avatarDiv.innerHTML = `<i class="fa-solid fa-user-astronaut"></i>`;
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.classList.add('chat-bubble');
  bubbleDiv.innerHTML = `<p class="streaming-text"><i class="fa-solid fa-circle-notch fa-spin"></i> Processing...</p>`; 
  
  containerDiv.appendChild(avatarDiv);
  containerDiv.appendChild(bubbleDiv);
  chatContainer.appendChild(containerDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
  
  const textElement = bubbleDiv.querySelector('.streaming-text');

  try {
    // Replace 'http://localhost:8000/chat' with your actual FastAPI endpoint
    const response = await fetch('http://localhost:8000/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: query })
    });

    if (!response.ok) throw new Error('Network response was not ok');

    textElement.innerHTML = ''; // Clear "Processing..." loader

    // Streaming the response
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let done = false;
    let streamedText = '';

    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      if (value) {
        const chunk = decoder.decode(value, { stream: true });
        streamedText += chunk;
        
        // Parse accumulated markdown using marked
        if (typeof marked !== 'undefined') {
          textElement.innerHTML = marked.parse(streamedText);
        } else {
          // Fallback if marked didn't load
          textElement.innerHTML = streamedText.replace(/\n/g, '<br>');
        }
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }
    // Stream completed, save to history
    messageHistory.push({ role: "CyberShield AI", text: streamedText, timestamp: new Date().toLocaleTimeString() });
  } catch (error) {
    console.error("Backend error:", error);
    textElement.innerHTML = "I am currently disconnected from my secure server. Please choose a topic from the main menu.";
  }
}

// Send Quick Reply from buttons
function sendQuickReply(topicName) {
  // Close sidebar on mobile after clicking quick reply
  if (window.innerWidth <= 1024) {
    const sidebar = document.getElementById('app-sidebar');
    sidebar.classList.remove('active');
  }
  
  appendUserMessage(topicName);
  showTypingIndicator();
  
  setTimeout(() => {
    removeTypingIndicator();
    processQuery(topicName);
  }, 1000);
}


/* ==========================================================================
   Interactive Cyber Safety Quiz Code
   ========================================================================== */

const quizQuestions = [
  {
    question: "Should you share your OTP (One Time Password) with bank representatives or caller identity verification agents?",
    options: ["Yes, if they verify my bank details first", "No, never share OTP with anyone under any circumstances"],
    correctIndex: 1
  },
  {
    question: "Is 'admin123' or your birth year a strong password for online accounts?",
    options: ["Yes, it is easy to remember and secure", "No, it is highly predictable and easily cracked by hackers"],
    correctIndex: 1
  },
  {
    question: "Should you click on links in unexpected SMS messages claiming you won a lottery or need to update your KYC?",
    options: ["Yes, just to check if it's real", "No, these are common phishing links that compromise your device"],
    correctIndex: 1
  },
  {
    question: "Does the Digital Personal Data Protection (DPDP) Act 2023 give Indian citizens control over their personal data privacy?",
    options: ["Yes, individuals have rights to consent, access, and erasure of data", "No, it only applies to government authorities"],
    correctIndex: 0
  },
  {
    question: "Can women in India report cyberstalking and online harassment on the national cybercrime portal anonymously?",
    options: ["Yes, the portal allows reporting of crimes against women/children anonymously", "No, you must visit a local police station in person first"],
    correctIndex: 0
  }
];

let currentQuestionIndex = 0;
let quizScore = 0;

function setupQuiz() {
  currentQuestionIndex = 0;
  quizScore = 0;
}

function startQuiz() {
  document.getElementById('quiz-start-screen').classList.remove('active');
  document.getElementById('quiz-result-screen').classList.remove('active');
  document.getElementById('quiz-question-screen').classList.add('active');
  
  showQuizQuestion();
}

function showQuizQuestion() {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  
  // Update progress text & progress bar width
  const progressText = document.getElementById('quiz-progress-text');
  const progressBar = document.getElementById('quiz-progress-bar');
  
  const qNum = currentQuestionIndex + 1;
  progressText.textContent = `Question ${qNum} of ${quizQuestions.length}`;
  progressBar.style.width = `${(qNum / quizQuestions.length) * 100}%`;
  
  // Set question text
  const qTextEl = document.getElementById('quiz-question-text');
  qTextEl.textContent = currentQuestion.question;
  
  // Set options buttons
  const optionsContainer = document.getElementById('quiz-options-container');
  optionsContainer.innerHTML = '';
  
  currentQuestion.options.forEach((optText, index) => {
    const btn = document.createElement('button');
    btn.classList.add('quiz-opt-btn');
    btn.textContent = optText;
    btn.onclick = () => selectQuizOption(index);
    optionsContainer.appendChild(btn);
  });
}

function selectQuizOption(selectedIndex) {
  const currentQuestion = quizQuestions[currentQuestionIndex];
  const optionButtons = document.querySelectorAll('.quiz-opt-btn');
  
  // Disable options after selection
  optionButtons.forEach(btn => btn.disabled = true);
  
  if (selectedIndex === currentQuestion.correctIndex) {
    optionButtons[selectedIndex].classList.add('correct');
    quizScore++;
  } else {
    optionButtons[selectedIndex].classList.add('wrong');
    optionButtons[currentQuestion.correctIndex].classList.add('correct');
  }
  
  // Proceed to next question after short delay
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < quizQuestions.length) {
      showQuizQuestion();
    } else {
      showQuizResult();
    }
  }, 1500);
}

function showQuizResult() {
  document.getElementById('quiz-question-screen').classList.remove('active');
  const resultScreen = document.getElementById('quiz-result-screen');
  resultScreen.classList.add('active');
  
  const scoreText = document.getElementById('quiz-score-text');
  const badgeContainer = document.getElementById('quiz-badge-container');
  badgeContainer.innerHTML = '';
  
  // Score text formatting matches requested structure
  scoreText.innerHTML = `Cyber Safety Score: <strong>${quizScore}/${quizQuestions.length}</strong><br><br>`;
  
  if (quizScore === quizQuestions.length) {
    scoreText.innerHTML += "Excellent! You demonstrate strong cybersecurity awareness.";
    
    // Earn Badge
    badgeContainer.innerHTML = `
      <div class="badge-earned">
        <i class="fa-solid fa-award badge-icon"></i>
        <span class="badge-name">Cyber Guard</span>
      </div>
    `;
  } else if (quizScore >= 3) {
    scoreText.innerHTML += "Good job! You have basic security knowledge, but watch out for scams.";
    
    // Earn Apprentice Badge
    badgeContainer.innerHTML = `
      <div class="badge-earned">
        <i class="fa-solid fa-shield-halved badge-icon" style="color: var(--accent);"></i>
        <span class="badge-name" style="color: var(--accent);">Security Shield</span>
      </div>
    `;
  } else {
    scoreText.innerHTML += "We recommend reviewing the safety tips in our chatbot menu to protect yourself online.";
  }
}

function restartQuiz() {
  setupQuiz();
  startQuiz();
}

// Export Chat History to .txt file
function exportChat() {
  if (messageHistory.length === 0) {
    alert("No chat history to export.");
    return;
  }
  let fileContent = "CyberShield AI - Chat History Export\n";
  fileContent += "Date: " + new Date().toDateString() + "\n";
  fileContent += "=========================================\n\n";
  messageHistory.forEach(msg => {
    fileContent += `[${msg.timestamp}] ${msg.role}:\n${msg.text}\n\n`;
  });
  
  const blob = new Blob([fileContent], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `CyberShield_Chat_Export_${new Date().toISOString().slice(0,10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// AI Scam Analyzer & URL Scanner Logic
async function checkScamAI() {
  const inputEl = document.getElementById('scam-checker-input');
  const resultEl = document.getElementById('scam-checker-result');
  const text = inputEl.value.trim();
  
  if (!text) {
    resultEl.style.display = 'none';
    return;
  }
  
  resultEl.style.display = 'block';
  resultEl.className = "scam-result-box";
  resultEl.style.border = "1px solid var(--accent)";
  resultEl.style.background = "rgba(15, 23, 42, 0.8)";
  resultEl.style.color = "var(--text-main)";
  resultEl.innerHTML = `<p style="text-align: center;"><i class="fa-solid fa-circle-notch fa-spin"></i> Analyzing conversation...</p>`;

  // 1. Local URL Scanner Logic
  let localFlags = [];
  const urlRegex = /((https?:\/\/)?(www\.)?([a-zA-Z0-9-]{2,256})\.([a-zA-Z]{2,6})\b([-a-zA-Z0-9@:%_\+.~#?&//=]*))/gi;
  const urls = text.match(urlRegex);
  if (urls) {
    urls.forEach(url => {
      const lowerUrl = url.toLowerCase();
      if (lowerUrl.startsWith("http://")) {
        localFlags.push(`Insecure link detected (HTTP instead of HTTPS): ${url}`);
      }
      if (lowerUrl.includes(".apk")) {
        localFlags.push(`Android application download (.apk) detected: ${url}`);
      }
      if (lowerUrl.includes("gooogle") || lowerUrl.includes("gogle") || lowerUrl.includes("googgle")) {
        localFlags.push(`Google typosquatting domain detected: ${url}`);
      }
      if (lowerUrl.includes("amazn") || lowerUrl.includes("amajon") || lowerUrl.includes("amazon-gift") || lowerUrl.includes("amazon-free")) {
        localFlags.push(`Amazon typosquatting/gift-scam domain detected: ${url}`);
      }
      if (lowerUrl.includes("netflix-free") || lowerUrl.includes("netflixx") || lowerUrl.includes("netflx")) {
        localFlags.push(`Netflix impersonation domain detected: ${url}`);
      }
      if (lowerUrl.includes("sbi-kyc") || lowerUrl.includes("sbi-netbanking") || lowerUrl.includes("yonosbi") || lowerUrl.includes("statebank")) {
        if (!lowerUrl.includes("sbi.co.in") && !lowerUrl.includes("statebankofindia.com")) {
          localFlags.push(`SBI bank phishing/spoofed domain detected: ${url}`);
        }
      }
      if (lowerUrl.includes("hdfc-kyc") || lowerUrl.includes("hdfc-netbanking") || lowerUrl.includes("hdfcbank-")) {
        if (!lowerUrl.includes("hdfcbank.com")) {
          localFlags.push(`HDFC bank phishing/spoofed domain detected: ${url}`);
        }
      }
      if (lowerUrl.includes("paypa1") || lowerUrl.includes("paypaI") || lowerUrl.includes("paypal-security")) {
        localFlags.push(`PayPal phishing/spoofed domain detected: ${url}`);
      }
      if (lowerUrl.includes("kyc-verify") || lowerUrl.includes("support-bank") || lowerUrl.includes("verification-login")) {
        localFlags.push(`Suspicious account verification domain pattern detected: ${url}`);
      }
    });
  }

  // 2. AI Analyzer Logic
  try {
    const response = await fetch('http://localhost:8000/analyze_scam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });

    if (!response.ok) throw new Error('Network response was not ok');
    
    const data = await response.json();
    
    // Combine local URL flags with AI flags
    const combinedFlags = [...localFlags, ...data.flags];
    const isSuspicious = data.is_suspicious || localFlags.length > 0;
    
    if (isSuspicious) {
      resultEl.className = "scam-result-box suspicious";
      resultEl.style.border = "1px solid var(--error)";
      resultEl.style.background = "var(--error-glow)";
      resultEl.style.color = "#ff8a8a";
      
      let html = `<strong>Verdict: ⚠️ HIGH RISK (${Math.max(data.confidence, localFlags.length > 0 ? 95 : 0)}% Confidence)</strong><br><br>`;
      html += `<strong>Red Flags:</strong><br><ul style="padding-left: 15px; margin-top: 5px;">`;
      combinedFlags.forEach(f => {
        html += `<li>${f}</li>`;
      });
      html += `</ul><br><strong>Analysis:</strong> ${data.analysis}`;
      resultEl.innerHTML = html;
    } else {
      resultEl.className = "scam-result-box safe";
      resultEl.style.border = "1px solid var(--success)";
      resultEl.style.background = "var(--success-glow)";
      resultEl.style.color = "#8eff8e";
      
      resultEl.innerHTML = `<strong>Verdict: ✅ LOW RISK (${data.confidence}% Confidence)</strong><br><br><strong>Analysis:</strong> ${data.analysis}<br><br><em>Always stay cautious.</em>`;
    }
  } catch (error) {
    console.error("Error analyzing scam:", error);
    resultEl.innerHTML = `Error connecting to AI Analyzer. Please try again later.`;
  }
}

// Emergency Mode Logic
function startEmergencyMode() {
  isEmergencyMode = true;
  const chatContainer = document.getElementById('chat-messages-container');
  chatContainer.innerHTML = '';
  
  // Style changes to indicate emergency mode
  document.querySelector('.app-header').style.borderBottom = "2px solid var(--error)";
  document.querySelector('.status-indicator').classList.remove('online');
  document.querySelector('.status-indicator').style.background = "var(--error)";
  document.querySelector('.status-indicator').style.boxShadow = "0 0 10px var(--error)";
  document.querySelector('.status-text').textContent = "EMERGENCY MODE ACTIVE";
  document.querySelector('.status-text').style.color = "var(--error)";
  
  // Close sidebar if mobile
  if (window.innerWidth <= 1024) {
    document.getElementById('app-sidebar').classList.remove('active');
  }

  const initialEmergencyMsg = `🚨 **EMERGENCY INCIDENT RESPONSE ACTIVATED** 🚨\n\nI am the Incident Response Agent. Please tell me exactly what happened.\n- Did you lose money?\n- Has your data been compromised?\n- What platform or app was involved?`;
  appendBotMessage(initialEmergencyMsg, "Incident Response Agent");
}

async function fetchEmergencyResponse(query) {
  const chatContainer = document.getElementById('chat-messages-container');
  
  const containerDiv = document.createElement('div');
  containerDiv.classList.add('chat-bubble-container', 'bot');
  
  const avatarDiv = document.createElement('div');
  avatarDiv.classList.add('bot-avatar');
  avatarDiv.innerHTML = `<i class="fa-solid fa-truck-medical"></i>`; // Emergency icon
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.classList.add('chat-bubble');
  bubbleDiv.style.border = "1px solid var(--error)";
  bubbleDiv.innerHTML = `<p class="streaming-text" style="color: #ff8a8a;"><i class="fa-solid fa-circle-notch fa-spin"></i> Analyzing Incident...</p>`; 
  
  containerDiv.appendChild(avatarDiv);
  containerDiv.appendChild(bubbleDiv);
  chatContainer.appendChild(containerDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
  
  const textElement = bubbleDiv.querySelector('.streaming-text');

  try {
    const response = await fetch('http://localhost:8000/emergency_triage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: query })
    });

    if (!response.ok) throw new Error('Network response was not ok');

    textElement.innerHTML = ''; 
    textElement.style.color = "inherit";

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let done = false;
    let streamedText = '';

    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      if (value) {
        const chunk = decoder.decode(value, { stream: true });
        streamedText += chunk;
        
        if (typeof marked !== 'undefined') {
          textElement.innerHTML = marked.parse(streamedText);
        } else {
          textElement.innerHTML = streamedText.replace(/\n/g, '<br>');
        }
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }
    messageHistory.push({ role: "Incident Response Agent", text: streamedText, timestamp: new Date().toLocaleTimeString() });
  } catch (error) {
    console.error("Backend error:", error);
    textElement.innerHTML = "Error connecting to Emergency Server. Please call 1930 immediately.";
  }
}

// AI Security Report Generator
async function generatePoliceReport() {
  const chatContainer = document.getElementById('chat-messages-container');
  
  const containerDiv = document.createElement('div');
  containerDiv.classList.add('chat-bubble-container', 'bot');
  
  const avatarDiv = document.createElement('div');
  avatarDiv.classList.add('bot-avatar');
  avatarDiv.innerHTML = `<i class="fa-solid fa-file-contract"></i>`; 
  
  const bubbleDiv = document.createElement('div');
  bubbleDiv.classList.add('chat-bubble');
  bubbleDiv.style.border = "1px solid var(--accent)";
  bubbleDiv.innerHTML = `<p class="streaming-text"><i class="fa-solid fa-circle-notch fa-spin"></i> Generating Legal Report from Chat Context...</p>`; 
  
  containerDiv.appendChild(avatarDiv);
  containerDiv.appendChild(bubbleDiv);
  chatContainer.appendChild(containerDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
  
  const textElement = bubbleDiv.querySelector('.streaming-text');

  try {
    const historyText = messageHistory.map(m => `${m.role}: ${m.text}`).join('\n');

    const response = await fetch('http://localhost:8000/generate_report', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: historyText })
    });

    if (!response.ok) throw new Error('Network response was not ok');

    textElement.innerHTML = ''; 

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let done = false;
    let streamedText = '';

    while (!done) {
      const { value, done: readerDone } = await reader.read();
      done = readerDone;
      if (value) {
        const chunk = decoder.decode(value, { stream: true });
        streamedText += chunk;
        
        if (typeof marked !== 'undefined') {
          textElement.innerHTML = marked.parse(streamedText);
        } else {
          textElement.innerHTML = streamedText.replace(/\n/g, '<br>');
        }
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }
    
    // Add a download button for the report
    const downloadBtn = document.createElement('button');
    downloadBtn.className = "btn btn-secondary";
    downloadBtn.style.marginTop = "10px";
    downloadBtn.innerHTML = `<i class="fa-solid fa-download"></i> Download Report (TXT)`;
    downloadBtn.onclick = () => {
      const blob = new Blob([streamedText], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Cybercrime_Report_${new Date().toISOString().slice(0,10)}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };
    bubbleDiv.appendChild(downloadBtn);

    messageHistory.push({ role: "Report Generator Agent", text: streamedText, timestamp: new Date().toLocaleTimeString() });
  } catch (error) {
    console.error("Backend error:", error);
    textElement.innerHTML = "Error generating report. Please check your connection.";
  }
}

// Populate Latest Scams Ticker (Fallback static data)
const fallbackScams = [
  "🚨 <strong>Digital Arrest Scam:</strong> Fake CBI/Customs officers extorting money via Skype. <a href='https://indianexpress.com/article/explained/everyday-explainers/what-is-digital-arrest-how-does-this-scam-work-9311656/' target='_blank' rel='noopener'>Read More</a>",
  "⚠️ <strong>Deepfake Voice Cloning:</strong> Scammers cloning voices of relatives to ask for emergency UPI transfers. <a href='https://www.thehindu.com/sci-tech/technology/how-deepfakes-and-voice-cloning-are-fueling-cyber-extortion/article68026136.ece' target='_blank' rel='noopener'>Read More</a>",
  "📉 <strong>Fake Trading Apps:</strong> Promises of 200% returns via malicious APKs. <a href='https://www.livemint.com/money/personal-finance/fake-trading-apps-how-investors-are-being-scammed-and-ways-to-stay-safe-11710920000000.html' target='_blank' rel='noopener'>Read More</a>",
  "💼 <strong>Part-Time Job Fraud:</strong> Telegram tasks paying initially, then stealing deposits. <a href='https://www.thehindu.com/news/cities/bangalore/the-part-time-job-scam-how-it-works-and-how-to-stay-safe/article66800000.ece' target='_blank' rel='noopener'>Read More</a>",
  "📦 <strong>Fake Customs Duty:</strong> SMS claiming a package is stuck and requires a small fee. <a href='https://indianexpress.com/article/cities/delhi/fake-customs-officials-dupe-delhi-doctor-of-rs-4-5-lakh-9000000/' target='_blank' rel='noopener'>Read More</a>",
  "🏦 <strong>KYC Pan Link Scam:</strong> Fake bank SMS stating account will be blocked today. <a href='https://www.livemint.com/money/personal-finance/pan-card-update-scam-how-fraudsters-are-using-fake-sms-to-steal-money-11680000000000.html' target='_blank' rel='noopener'>Read More</a>"
];

async function fetchLatestScamNews() {
  // Google News RSS feed for cybercrime/scams in India, converted to JSON via rss2json
  const rssUrl = encodeURIComponent("https://news.google.com/rss/search?q=cybercrime+OR+scam+OR+fraud+OR+phishing+india&hl=en-IN&gl=IN&ceid=IN:en");
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`;
  
  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    
    if (data.status === 'ok' && data.items && data.items.length > 0) {
      // Map the top 6 news items to HTML strings
      return data.items.slice(0, 6).map(item => {
        // Create a short title to avoid super long ticker items
        const shortTitle = item.title.length > 70 ? item.title.substring(0, 70) + '...' : item.title;
        return `🚨 <strong>Latest Alert:</strong> ${shortTitle} <a href='${item.link}' target='_blank' rel='noopener'>Read More</a>`;
      });
    }
  } catch (error) {
    console.error("Failed to fetch dynamic scam news:", error);
  }
  
  // Fallback to static scams if fetch fails
  return fallbackScams;
}

async function populateTicker() {
  const tickerScroll = document.getElementById('ticker-scroll');
  if (tickerScroll) {
    const scamsToDisplay = await fetchLatestScamNews();
    let content = '';
    
    scamsToDisplay.forEach(scam => {
      content += `<span class="ticker-item">${scam}</span>`;
    });
    // Duplicate for smooth infinite scrolling
    scamsToDisplay.forEach(scam => {
      content += `<span class="ticker-item">${scam}</span>`;
    });
    
    tickerScroll.innerHTML = content;
  }
}

// Call on load
document.addEventListener('DOMContentLoaded', () => {
  populateTicker();
});

