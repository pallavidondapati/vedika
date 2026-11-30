# Vedika: Plan Your Function by Speaking

Vedika is a frontend-only, voice-first web application built with React, TypeScript, Vite, and the browser Web Speech API (`SpeechRecognition` and `SpeechSynthesis`). A family organiser can speak their function details in **English (`en-IN`)** or **Telugu (`te-IN`)** (including Telugu script and common English words mixed into Telugu) and compare four sample Vizianagaram vegetarian catering quotes without typing or filling forms.

## Browser Requirement (Google Chrome)

- **Use Google Chrome** (desktop or Android) for full Web Speech API `SpeechRecognition` support.
- Microphone access requires a secure origin (`https://` or `http://localhost`).
- If a device lacks an installed Telugu (`te-IN`) text-to-speech voice, Vedika automatically displays a clear notice and presents all prompts in large Telugu text before listening.
- If voice recognition fails twice on any step—or if microphone permission is denied / unsupported—Vedika displays quick-tap buttons and a text input fallback.

## Local Development Setup

No `.env` file, backend server, database, or API key is required.

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in Google Chrome.

To create a production build:

```bash
npm run build
```

## Docker Setup

Run the production nginx build on port `8080` without creating a `.env` file:

```bash
docker compose up --build
```

Open `http://localhost:8080` in Google Chrome.

## Voice Test Script

### English (`en-IN`) Test Flow (150 Guests / ₹40,000 Budget)
1. Select **English (en-IN)** and tap the large microphone button once.
2. Answer each spoken question one by one:
   - Function type: `"Wedding"`
   - Date: `"20 December"`
   - Location: `"Vizianagaram"`
   - Guests: `"150"` (or `"one hundred fifty"`)
   - Food preference: `"Vegetarian"`
   - Dishes wanted: `"Rice, sambar, two curries, sweet, curd"`
   - Total budget: `"Forty thousand"` (or `"40000"`)
3. Vedika reads all details back and asks `"Is this correct?"` -> Say `"Yes"` (or test `"Change budget"` / `"No"`).
4. Vedika asks `"May I check four sample caterers? These calls are simulated."` -> Say `"Yes"`.
5. Watch and hear the four `SIMULATED CALL` cards (Caterers A, B, C, D).
6. Vedika compares results:
   - **Caterer A**: ₹240 × 150 + ₹2,000 = **₹38,000** (Available, within budget; missing Curd)
   - **Caterer B**: ₹260 × 150 + ₹0 = **₹39,000** (Available, within budget; includes Curd)
   - **Caterer C**: ₹220 × 150 + ₹7,500 = **₹40,500** (Available, ₹500 over budget)
   - **Caterer D**: ₹230 × 150 + ₹0 = **₹34,500** (Unavailable)
7. Try saying `"D"` (rejected as unavailable), then say `"A"` or `"B"`.
8. Confirm `"Yes"` to view the dummy contact and disclaimer.

### Telugu (`te-IN`) Test Flow
1. Select **తెలుగు (te-IN)** and tap the microphone button.
2. Speak answers in Telugu or mixed Tenglish:
   - `"పెళ్ళి"`
   - `"డిసెంబర్ 20"`
   - `"విజయనగరం"`
   - `"150"` or `"నూట యాభై"`
   - `"శాకాహారం"` or `"వెజ్"`
   - `"అన్నం, సాంబార్, రెండు కూరలు, స్వీట్"`
   - `"నలభై వేలు"`
3. Confirm with `"అవును"` / `"సరే"`.
4. Voice commands anytime: `"మళ్ళీ చెప్పు"` (repeat), `"ఆపు"` (stop), `"మొదటి నుండి"` (start over).

## Simulated-Call Limitation

All four caterers (A, B, C, D), their pricing, availability, transcripts, phone numbers, and Vizianagaram addresses are **fictional sample data** for demonstration only. Every call is clearly marked **SIMULATED CALL**. **Nothing is booked or paid**—users must contact and confirm with a real caterer independently.

## Third-Party Dependencies

- **React & React DOM** (`react`, `react-dom`): UI rendering
- **Vite & `@vitejs/plugin-react`**: Build tooling and dev server
- **TypeScript**: Static type safety
- **Tailwind CSS** (`tailwindcss`, `@tailwindcss/vite`): Styling
- **Lucide React** (`lucide-react`): Interface icons
- **Motion** (`motion`): Installed in template dependencies
- **Google Fonts** (`Fraunces`, `Plus Jakarta Sans`, `Noto Sans Telugu`): Typography loaded via `index.html`
- **Browser Web Speech API**: Native `SpeechRecognition` / `webkitSpeechRecognition` and `SpeechSynthesis` (zero external AI or backend APIs)
