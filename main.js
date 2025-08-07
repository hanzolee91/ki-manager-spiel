// ===== GAME STATE =====
class QuizGame {
    constructor() {
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.golfPosition = 0;
        this.selectedAnswers = [];
        this.gameStarted = false;
        this.gameEnded = false;
        
        // Power-ups
        this.powerUps = {
            fiftyFifty: 3,
            skip: 1,
            hint: 2,
            lightning: 1,
            smartGuess: 2,
            secondChance: 1,
            luckyStar: 3
        };
        
        // Power-up effects
        this.activeEffects = {
            lightning: 0, // remaining questions with double points
            secondChanceUsed: false // for current question
        };
        
        // Streak system
        this.streak = 0;
        this.xp = 0;
        
        // Game elements
        this.initElements();
        this.attachEventListeners();
        // Fragen werden erst beim Spielstart geladen
    }
    
    initElements() {
        // Main game elements
        this.startScreen = document.getElementById('start-screen');
        this.endScreen = document.getElementById('end-screen');
        this.quizCard = document.getElementById('quiz-card');
        
        // Quiz elements
        this.questionText = document.getElementById('question-text');
        this.answersSection = document.getElementById('answers-section');
        this.confirmBtn = document.getElementById('confirm-btn');
        this.nextBtn = document.getElementById('next-btn');
        
        // Feedback
        this.feedbackSection = document.getElementById('feedback-section');
        this.feedbackIcon = document.getElementById('feedback-icon');
        this.feedbackText = document.getElementById('feedback-text');
        this.explanation = document.getElementById('explanation');
        
        // Carrot comment
        this.carrotText = document.getElementById('carrot-text');
        
        // Score and progress
        this.scoreElement = document.getElementById('score');
        this.currentQuestionElement = document.getElementById('current-question');
        this.totalQuestionsElement = document.getElementById('total-questions');
        this.finalScoreElement = document.getElementById('final-score');
        this.performanceMessage = document.getElementById('performance-message');
        this.streakElement = document.getElementById('streak-count');
        this.xpElement = document.getElementById('xp-points');
        
        // Golf course
        this.golfBall = document.getElementById('golf-ball');
        this.pony = document.getElementById('pony');
        this.golfPositions = document.querySelectorAll('.golf-position, .golf-hole');
        
        // Power-ups
        this.fiftyFiftyBtn = document.getElementById('fifty-fifty-btn');
        this.skipBtn = document.getElementById('skip-question-btn');
        this.hintBtn = document.getElementById('hint-btn');
        this.lightningBtn = document.getElementById('lightning-btn');
        this.smartGuessBtn = document.getElementById('smart-guess-btn');
        this.secondChanceBtn = document.getElementById('second-chance-btn');
        this.luckyStarBtn = document.getElementById('lucky-star-btn');
        
        // Power-up counters
        this.fiftyFiftyCount = document.getElementById('fifty-fifty-count');
        this.skipCount = document.getElementById('skip-count');
        this.hintCount = document.getElementById('hint-count');
        this.lightningCount = document.getElementById('lightning-count');
        this.smartGuessCount = document.getElementById('smart-guess-count');
        this.secondChanceCount = document.getElementById('second-chance-count');
        this.luckyStarCount = document.getElementById('lucky-star-count');
        
        // Shop
        this.shopBtn = document.getElementById('shop-btn');
        this.shopModal = document.getElementById('shop-modal');
        this.closeShopBtn = document.getElementById('close-shop');
        this.buyButtons = document.querySelectorAll('.buy-btn');
        
        // Start/Restart buttons
        this.startGameBtn = document.getElementById('start-game-btn');
        this.restartGameBtn = document.getElementById('restart-game-btn');
        
        // Loading indicator
        this.loadingIndicator = document.getElementById('loading-indicator');
    }
    
    attachEventListeners() {
        this.startGameBtn.addEventListener('click', () => this.startGame());
        this.restartGameBtn.addEventListener('click', () => this.restartGame());
        this.confirmBtn.addEventListener('click', () => this.confirmAnswer());
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        
        // Power-ups
        this.fiftyFiftyBtn.addEventListener('click', () => this.useFiftyFifty());
        this.skipBtn.addEventListener('click', () => this.skipQuestion());
        this.hintBtn.addEventListener('click', () => this.useHint());
        this.lightningBtn.addEventListener('click', () => this.useLightning());
        this.smartGuessBtn.addEventListener('click', () => this.useSmartGuess());
        this.secondChanceBtn.addEventListener('click', () => this.useSecondChance());
        this.luckyStarBtn.addEventListener('click', () => this.useLuckyStar());
        
        // Shop
        this.shopBtn.addEventListener('click', () => this.openShop());
        this.closeShopBtn.addEventListener('click', () => this.closeShop());
        this.shopModal.addEventListener('click', (e) => {
            if (e.target === this.shopModal) this.closeShop();
        });
        
        this.buyButtons.forEach(btn => {
            btn.addEventListener('click', () => this.buyItem(btn.dataset.item));
        });
    }
    
    async loadQuestions() {
        try {
            console.log('🥕 Versuche Fragen vom Server zu laden...'); // Debug
            const response = await fetch('questions.json');
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            this.questions = await response.json();
            console.log(`🥕 ${this.questions.length} Fragen erfolgreich vom Server geladen!`); // Debug
            this.totalQuestionsElement.textContent = this.questions.length;
            return true;
        } catch (error) {
            console.warn('Server-Laden fehlgeschlagen, verwende eingebettete Fallback-Fragen:', error);
            // Fallback: Verwende eingebettete Fragen
            this.questions = await this.getAllQuestions();
            console.log(`🥕 ${this.questions.length} Fallback-Fragen geladen!`); // Debug
            this.totalQuestionsElement.textContent = this.questions.length;
            return this.questions.length > 0;
        }
    }
    
        async getAllQuestions() {
        // Alle 125 Fragen direkt eingebettet - keine Server-Abhängigkeit!
        // Diese werden verwendet, wenn der Server nicht erreichbar ist
        try {
            const response = await fetch('questions.json');
            if (response.ok) {
                return await response.json();
            }
        } catch (error) {
            console.log('Fallback zu eingebetteten Fragen');
        }
        
        // Fallback mit allen 125 Fragen - direkt von questions.json kopiert
        return [
  {
    "id": 1,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen beschreibt die OECD-Deﬁnition von Künstlicher Intelligenz? (1+)",
    "options": [
      "Die Fähigkeit einer Maschine, menschliche Fähigkeiten wie logisches Denken, Lernen, Planen und Kreativität zu imitieren.",
      "Ein System, das autonom arbeitet und keine menschliche Kontrolle benötigt.",
      "Eine Technologie, die Maschinen erlaubt, aus Erfahrungen zu lernen.",
      "KI-Systeme können ihre Umwelt wahrnehmen und mit dieser interagieren, um bestimmte Ziele zu erreichen."
    ],
    "correct_answers": [
      "A",
      "D"
    ],
    "explanation": "Die OECD definiert KI als Systeme, die menschenähnliche kognitive Fähigkeiten imitieren (A) und mit ihrer Umwelt interagieren können, um Ziele zu erreichen (D). Autonomie ohne Kontrolle (B) ist nicht Teil der Definition, und C allein ist zu eng gefasst.",
    "carrot_comment": "Ah, eine schöne Grundlagenfrage! 🤓 KI ist wie ein cleverer Gärtner - sie nimmt wahr, lernt und handelt zielgerichtet!"
  },
  {
    "id": 2,
    "type": "Multiple-Choice",
    "question": "Was versteht man unter \"Machine Learning\" (ML)? (1+)",
    "options": [
      "Eine Methode, die es Maschinen erlaubt, ohne menschliche Anleitung zu lernen.",
      "Das Trainieren eines Computers, um große Datenmengen zu analysieren und Muster zu erkennen.",
      "Ein System, das ausschließlich auf vorgegebenen Regeln basiert.",
      "Ein K-Teilbereich, der es ermöglicht, sich an neue Daten anzupassen und die Leistung zu verbessern."
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "Machine Learning ermöglicht autonomes Lernen (A), Mustererkennung in großen Datenmengen (B) und Anpassung an neue Daten (D). Regelbasierte Systeme (C) sind hingegen das Gegenteil von ML.",
    "carrot_comment": "Machine Learning ist wie das Wachsen einer Karotte! 🥕 Je mehr Daten (Wasser), desto schlauer wird das System!"
  },
  {
    "id": 3,
    "type": "Multiple-Choice",
    "question": "Welche Eigenschaften zeichnen eine Künstliche Intelligenz aus? (1+)",
    "options": [
      "Anpassungsfähigkeit",
      "Starrheit und Unveränderlichkeit",
      "Interaktivität",
      "Kontextbewusstsein und Kommunikationsfähigkeit"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ],
    "explanation": "KI-Systeme zeichnen sich durch Anpassungsfähigkeit (A), Interaktivität (C) und Kontextbewusstsein (D) aus. Starrheit (B) ist das Gegenteil von intelligenter Technologie.",
    "carrot_comment": "Eine gute KI ist wie ein geselliges Gemüse - flexibel, interaktiv und immer im Gespräch! 🗣️"
  },
  {
    "id": 4,
    "type": "Multiple-Choice",
    "question": "Was ist der Unterschied zwischen \"theoriebasierter KI\" und \"datengetriebener KI\"? (1+)",
    "options": [
      "Theoriebasierte KI basiert auf festgelegten Regeln und Algorithmen.",
      "Datengetriebene KI lernt aus großen Datenmengen.",
      "Theoriebasierte KI nutzt immer neuronale Netze.",
      "Datengetriebene KI basiert auf der Nutzung großer Datenmengen zur Mustererkennung."
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "Theoriebasierte KI folgt vordefinierten Regeln (A), während datengetriebene KI aus großen Datenmengen lernt (B, D). Theoriebasierte KI nutzt nicht zwangsläufig neuronale Netze (C ist falsch).",
    "carrot_comment": "Das ist wie Kochen nach Rezept vs. experimentieren! 👨‍🍳 Beide Wege führen zum Ziel, aber auf unterschiedliche Art!"
  },
  {
    "id": 5,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen beschreibt maschinelles Lernen (ML)? (1+)",
    "options": [
      "Maschinelles Lernen verwendet Algorithmen, um aus Daten zu lernen und Vorhersagen zu treﬀen.",
      "Maschinelles Lernen basiert auf der Fähigkeit, sich selbst zu verbessern.",
      "Maschinelles Lernen ist eine KI-Methode, die es Maschinen ermöglicht, Erfahrungen zu nutzen, um ihre Leistung zu optimieren.",
      "Maschinelles Lernen ist identisch mit klassischer Programmierung."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "ML nutzt Algorithmen für datenbasierte Vorhersagen (A), kann sich selbst verbessern (B) und optimiert Leistung durch Erfahrungen (C). Es unterscheidet sich grundlegend von klassischer Programmierung (D ist falsch).",
    "carrot_comment": "ML ist wie ein fleißiger Schüler - lernt aus Erfahrungen und wird immer besser! 📚✨"
  },
  {
    "id": 6,
    "type": "Multiple-Choice",
    "question": "Was ist der Zweck eines neuronalen Netzwerks im Kontext von KI? (1+)",
    "options": [
      "Es speichert große Datenmengen für die Verarbeitung.",
      "Es hilft der KI, Daten in Schichten zu verarbeiten und Muster zu erkennen.",
      "Es verwendet mehrere verbundene Knoten (Neuronen), um komplexe Muster zu lernen.",
      "Es ist ein Hardwaregerät, das nur zur Speicherung von Informationen dient."
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "Neuronale Netzwerke verarbeiten Daten in Schichten für Mustererkennung (B) und nutzen vernetzte Neuronen für komplexes Lernen (C). Sie dienen nicht primär der Datenspeicherung (A, D).",
    "carrot_comment": "Neuronale Netze sind wie ein Gemüsegarten-Netzwerk! 🌱 Jede Schicht hilft beim Verstehen komplexerer Muster!"
  },
  {
    "id": 7,
    "type": "Multiple-Choice",
    "question": "Was ist der Unterschied zwischen schwacher und starker KI? (1+)",
    "options": [
      "Starke KI ist für speziﬁsche Aufgaben entwickelt, während schwache KI menschenähnlich lernen kann.",
      "Schwache KI nutzt keine Datenanalyse, während starke KI auf maschinellem Lernen basiert.",
      "Schwache KI ist für speziﬁsche Aufgaben entwickelt, während starke KI menschenähnlich lernen kann.",
      "Starke KI kann eigenständig kreative Problemlösungen ﬁnden."
    ],
    "correct_answers": [
      "C",
      "D"
    ],
    "explanation": "Schwache KI ist spezialisiert auf bestimmte Aufgaben, während starke KI allgemeine menschliche Intelligenz nachahmt (C) und kreative Problemlösungen entwickeln kann (D).",
    "carrot_comment": "Schwache KI ist wie ein Spezial-Werkzeug, starke KI wäre ein Allzweck-Gartenhelfer! 🛠️🤖"
  },
  {
    "id": 8,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Merkmale sind typisch für ein KI-System? (1+)",
    "options": [
      "Es kann nur vorgegebene Aufgaben ohne Abweichungen ausführen.",
      "Es arbeitet immer unter menschlicher Aufsicht.",
      "Es kann autonom arbeiten und sich an neue Daten anpassen.",
      "Es kann eigene Entscheidungen basierend auf vorherigen Erfahrungen treﬀen."
    ],
    "correct_answers": [
      "C",
      "D"
    ],
    "explanation": "KI-Systeme sind durch Autonomie und Anpassungsfähigkeit (C) sowie erfahrungsbasierte Entscheidungen (D) charakterisiert. Sie sind flexibler als starre Programme (A) und benötigen nicht immer Aufsicht (B).",
    "carrot_comment": "KI ist wie eine autonome Karotte - kann selbstständig wachsen und sich an neue Bedingungen anpassen! 🥕🌟"
  },
  {
    "id": 9,
    "type": "Multiple-Choice",
    "question": "Was versteht man unter der Anpassungsfähigkeit von KI? (1+)",
    "options": [
      "Die Fähigkeit der KI, sich an neue Eingaben und Anforderungen anzupassen.",
      "Die Fähigkeit der KI, ohne menschliche Anleitung zu lernen.",
      "Die Fähigkeit, die Leistung durch maschinelles Lernen zu verbessern.",
      "Die Fähigkeit, Aufgaben immer auf die gleiche Weise auszuführen."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "KI-Anpassungsfähigkeit umfasst Flexibilität bei neuen Eingaben (A), autonomes Lernen (B) und kontinuierliche Verbesserung (C). Starre Ausführung (D) ist das Gegenteil von Anpassungsfähigkeit.",
    "carrot_comment": "Anpassungsfähigkeit ist wie eine Karotte, die in verschiedenen Böden wächst! 🌱 Flexibel und lernbereit!"
  },
  {
    "id": 10,
    "type": "Multiple-Choice",
    "question": "Was beschreibt der Begriﬀ \"Deep Learning\"? (1+)",
    "options": [
      "Eine spezielle Art von maschinellem Lernen, das auf mehrschichtige neuronale Netze zurückgreift.",
      "Eine Technik, die darauf abzielt, komplexe Muster in großen Datenmengen zu erkennen.",
      "Eine Methode, die zur Mustererkennung und Sprachverarbeitung eingesetzt wird.",
      "Ein einfacher Algorithmus zur Vorhersage"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Deep Learning nutzt tiefe neuronale Netzwerke (A), erkennt komplexe Muster in großen Datenmengen (B) und wird für Mustererkennung und NLP eingesetzt (C). Es ist alles andere als ein einfacher Algorithmus (D).",
    "carrot_comment": "Deep Learning ist wie tiefes Graben - je tiefer man geht, desto mehr Schätze findet man! ⛏️💎"
  },
  {
    "id": 11,
    "type": "Multiple-Choice",
    "question": "Was sind die Ziele einer Künstlichen Intelligenz (KI)? (1+)",
    "options": [
      "Automatisierung von Routinetätigkeiten, um die Eﬃzienz zu steigern.",
      "Verbesserung der Entscheidungsﬁndung basierend auf großen Datenmengen.",
      "Vollständige Kontrolle über alle menschlichen Aktivtäten zu übernehmen.",
      "Ersetzung menschlicher Arbeitskräfte in allen Bereichen."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "KI zielt auf Effizienzsteigerung durch Automatisierung (A) und bessere datenbasierte Entscheidungen (B) ab. Totale Kontrolle (C) oder vollständige Ersetzung (D) sind nicht die Ziele ethischer KI-Entwicklung.",
    "carrot_comment": "KI ist ein Werkzeug zum Helfen, nicht zum Herrschen! 🥕 Wie ein guter Gartenhelfer!"
  },
  {
    "id": 12,
    "type": "Single-Choice",
    "question": "Was ist ChatGPT? (1+)",
    "options": [
      "Ein KI-Modell, das zur Textgenerierung auf Basis von menschlichen Eingaben verwendet wird.",
      "Eine App zur Textbearbeitung ohne KI-Funktionalität.",
      "Ein rein regelbasiertes System zur Erstellung von Texten.",
      "Eine KI, die ausschließlich für Kundensupport-Chatbots entwickelt wurde."
    ],
    "correct_answers": [
      "A"
    ],
    "explanation": "ChatGPT ist ein fortgeschrittenes KI-Sprachmodell für Textgenerierung (A). Es ist kein einfacher Texteditor (B), kein regelbasiertes System (C) und nicht nur für Support gedacht (D).",
    "carrot_comment": "ChatGPT ist wie ein sehr gesprächiger Gemüsegarten-Experte! 🥕 Es kann über alles reden!"
  },
  {
    "id": 13,
    "type": "Single-Choice",
    "question": "Was versteht man unter \"Natural Language Processing\" (NLP)? (1+)",
    "options": [
      "Eine Methode, um natürliche Sprache zu verstehen und zu generieren.",
      "Eine Technologie, die verwendet wird, um Bilder zu generieren.",
      "Eine Technik zur Vorhersage von Börsendaten.",
      "Eine Strategie zur Optimierung von neuronalen Netzwerken."
    ],
    "correct_answers": [
      "A"
    ],
    "explanation": "NLP ermöglicht es Computern, menschliche Sprache zu verstehen, zu interpretieren und zu generieren (A). Es hat nichts mit Bildgenerierung (B), Börsenprognosen (C) oder Netzwerkoptimierung (D) zu tun.",
    "carrot_comment": "NLP ist wie ein Sprachentalent! 🗣️ Es versteht was wir sagen und kann antworten!"
  },
  {
    "id": 14,
    "type": "Single-Choice",
    "question": "Was ist einer der größten Herausforderungen beim Einsatz von KI-Modellen wie ChatGPT? (1+)",
    "options": [
      "Die Schwierigkeit, dass KI-Systeme keine natürlichen Sprachen vollständig verstehen können.",
      "Die Modelle können keine Texte generieren.",
      "Die Modelle sind darauf ausgelegt, nur einfache Fragen zu beantworten und sind bei komplexen Themen unsicher.",
      "Die Modelle können auf falsche Informationen zurückgreifen und diese als richtig präsentieren."
    ],
    "correct_answers": [
      "D"
    ],
    "explanation": "Die größte Herausforderung ist das \"Halluzinationsproblem\" - KI kann falsche Informationen als Fakten präsentieren (D). Moderne KI versteht Sprache gut (A falsch), kann Texte generieren (B falsch) und behandelt komplexe Themen (C falsch).",
    "carrot_comment": "Manchmal erfindet KI Geschichten wie ein übereifrige Karotte im Garten! 🥕📚 Immer nachprüfen!"
  },
  {
    "id": 15,
    "type": "Single-Choice",
    "question": "Welches der folgenden Beispiele zeigt den Einsatz von Künstlicher Intelligenz (KI)? (1+)",
    "options": [
      "Ein Papierkalendar, der zur Organisation von Terminen verwendet wird.",
      "Ein Haushaltsroboter, der mit Kameras Objekte erkennt und Staubsaugen automatisch durchführt.",
      "Eine manuelle Schreibmaschine, die mechanisch Buchstaben auf Papier tippt.",
      "Ein einfacher Taschenrechner, der mathematische Berechnungen durchführt."
    ],
    "correct_answers": [
      "B"
    ],
    "explanation": "Der Haushaltsroboter nutzt KI-Technologien wie Objekterkennung und autonome Navigation (B). Die anderen Beispiele sind analoge oder einfache digitale Werkzeuge ohne KI-Funktionen.",
    "carrot_comment": "Ein Staubsaugerroboter ist wie ein fleißiges Gemüse - erkennt Hindernisse und macht sauber! 🤖"
  },
  {
    "id": 16,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Ziele verfolgt die KI-Verordnung? (1+)",
    "options": [
      "Förderung der Innovation und technologischen Entwicklung in der EU.",
      "Verbot der Nutzung von maschinellem Lernen.",
      "Sicherstellung eines hohen Schutzes für Gesundheit und Sicherheit.",
      "Ausschließliche Nutzung von KI-Systemen im Industriesektor."
    ],
    "correct_answers": [
      "A",
      "C"
    ],
    "explanation": "Die EU-KI-Verordnung fördert Innovation (A) und stellt gleichzeitig Gesundheits- und Sicherheitsschutz sicher (C). Sie verbietet nicht ML generell (B) oder beschränkt KI auf die Industrie (D).",
    "carrot_comment": "Die EU-KI-Verordnung ist wie ein weiser Gärtner - fördert Wachstum und sorgt für Sicherheit! 🎨🛮"
  },
  {
    "id": 17,
    "type": "Multiple-Choice",
    "question": "Für wen gilt unter anderem die KI-Verordnung? (1+)",
    "options": [
      "Anbieter, die in der EU KI-Systeme in Verkehr bringen oder in Betrieb nehmen.",
      "Betreiber, die in der EU ansässig sind oder sich in der EU niederlassen.",
      "Anbieter in Drittstaaten, die KI-Systeme ausschließlich für militärische Zwecke verwenden.",
      "Forschungsinstitute, die KI-Systeme nur für wissenschaftliche Zwecke entwickeln."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Die KI-Verordnung gilt für KI-Anbieter im EU-Markt (A) und EU-ansässige Betreiber (B). Rein militärische Anwendungen (C) und reine Forschung (D) haben oft Ausnahmen.",
    "carrot_comment": "Die Verordnung ist wie ein EU-weiter Gartenzaun - schützt alle im Garten! 🇪🇺🥕"
  },
  {
    "id": 18,
    "type": "Multiple-Choice",
    "question": "Wer gilt als Anbieter eines KI-Systems? (1+)",
    "options": [
      "Eine natürliche oder juristische Person, die ein KI-System entwickelt oder entwickeln lässt.",
      "Eine Person, die ein KI-System nur privat in der EU verwendet.",
      "Eine Behörde, die ein KI-System zu internen Verwaltungszwecken einsetzt.",
      "Eine Person, die ein KI-System unter ihrem eigenen Namen oder ihrer Handelsmarke auf dem Markt bereitstellt."
    ],
    "correct_answers": [
      "A",
      "D"
    ],
    "explanation": "Anbieter sind Entwickler (A) oder Marktbereitsteller unter eigenem Namen (D). Private Nutzer (B) und interne Behördenanwendungen (C) fallen nicht unter die Anbieter-Definition.",
    "carrot_comment": "Anbieter sind wie Gemüsehändler - sie bringen die KI-Karotten auf den Markt! 💼🥕"
  },
  {
    "id": 19,
    "type": "Multiple-Choice",
    "question": "Welche Maßnahmen müssen Anbieter und Betreiber von KI-Systemen ergreifen, um die KI- Kompetenz zu gewährleisten? (1+)",
    "options": [
      "Die Ausbildung so gestalten, dass sie die individuellen Kenntnisse und den Kontext der KI- Verwendung berücksichtigt.",
      "Technische Schulungen ohne Berücksichtigung des Kontextes der KI-Verwendung anbieten.",
      "Keine Verpﬂichtung zur Schulung, da die Nutzung von KI-Systemen selbsterklärend ist.",
      "Sicherstellen, dass alle Personen, die mit KI-Systemen arbeiten, ausreichend ausgebildet und geschult werden."
    ],
    "correct_answers": [
      "A",
      "D"
    ],
    "explanation": "KI-Kompetenz erfordert kontextuelle, individuelle Ausbildung (A) und umfassende Schulungen für alle KI-Nutzer (D). Kontextlose Schulungen (B) oder keine Schulungen (C) reichen nicht aus.",
    "carrot_comment": "Gute KI-Schulung ist wie Gärtnern lernen - jeder Boden und jede Pflanze ist anders! 🌱🎫"
  },
  {
    "id": 20,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Praktiken sind im Zusammenhang mit KI-Systemen verboten? (1+)",
    "options": [
      "Das Ausnutzen von Schwächen besonders schutzbedürftiger Personen oder Gruppen, um eine Schädigung zu bewirken.",
      "Das Erstellen von Datenbanken zur Gesichtserkennung durch massenhafte Scraping aus öﬀentlich zugänglichen Quellen im Internet.",
      "Die Bewertung des Sozialverhaltens einer Person (Social Scoring) mit unverhältnismäßigen Folgen für diese Person.",
      "Die Verwendung von biometrischen Echtzeit-Fernkennungssystemen in öﬀentlich zugänglichen Räumen, wenn diese ausschließlich zur Identiﬁkation von verdächtigen Personen verwendet werden."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Verboten sind: Ausnutzung verletzlicher Gruppen (A), massenhaftes Gesichts-Scraping (B) und schädliches Social Scoring (C). Biometrische Systeme (D) sind unter strengen Bedingungen teilweise erlaubt.",
    "carrot_comment": "Die KI-Verordnung schützt vor den dunklen Seiten der KI - wie ein Schutzschild für alle! 🛡️🥕"
  },
  {
    "id": 21,
    "type": "Multiple-Choice",
    "question": "Welche Kriterien bestimmen, ob ein KI-System als Hochrisiko-System eingestuft wird? (1+)",
    "options": [
      "Das System verwendet ausschließlich Open-Source-Daten.",
      "Das System wird in kritischen Infrastrukturen eingesetzt",
      "Das System hat potenziell große Auswirkungen auf die Gesundheit von Nutzern.",
      "Das System basiert auf Machine Learning"
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "Hochrisiko-Systeme sind durch Einsatz in kritischen Infrastrukturen (B) und potenzielle Gesundheitsauswirkungen (C) definiert. Die Datenquelle (A) oder ML-Basis (D) allein bestimmen nicht das Risiko.",
    "carrot_comment": "Hochrisiko ist wie ein empfindlicher Garten - braucht besondere Pflege und Aufmerksamkeit! 🏥🥕"
  },
  {
    "id": 22,
    "type": "Multiple-Choice",
    "question": "Welche Hauptziele verfolgt die EU-KI-Verordnung? (1+)",
    "options": [
      "Förderung der Innovation und technologischen Entwicklung in der EU.",
      "Sicherstellung eines hohen Schutzes der Gesundheit und Sicherheit.",
      "Sicherstellung der exklusiven Nutzung von KI-Systemen in europäischen Märkten.",
      "Ausschließliche Nutzung von KI-Systemen im Industriebereich."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Die Hauptziele sind Innovation fördern (A) und Gesundheit/Sicherheit schützen (B). Exklusivität für Europa (C) oder nur Industrie (D) sind nicht die Ziele.",
    "carrot_comment": "Die Verordnung ist wie ein ausgewogener Garten - Innovation blüht, aber sicher! 🌱🛮"
  },
  {
    "id": 23,
    "type": "Multiple-Choice",
    "question": "Welche Maßnahmen sind bei der Nutzung von biometrischen Echtzeit-Fernkennungssystemen notwendig? (1+)",
    "options": [
      "Genehmigung durch eine richterliche Instanz.",
      "Registrierung bei der nationalen Datenschutzbehörde.",
      "Überwachung durch menschliche Aufsicht.",
      "Anonymisierung aller erfassten Daten."
    ],
    "correct_answers": [
      "A",
      "C"
    ],
    "explanation": "Biometrische Echtzeit-Systeme benötigen richterliche Genehmigung (A) und menschliche Aufsicht (C). Reine Registrierung (B) oder Anonymisierung (D) reichen nicht aus.",
    "carrot_comment": "Biometrische Systeme sind wie scharfe Gartenwerkzeuge - brauchen Erlaubnis und Aufsicht! 🔍👨‍⚖️"
  },
  {
    "id": 24,
    "type": "Multiple-Choice",
    "question": "Was bedeutet \"Social Scoring\" im Kontext der KI-Verordnung? (1+)",
    "options": [
      "Nutzung von KI zur Steigerung der sozialen Medienpräsenz.",
      "Systematische Einstufung von Personen in soziale Kategorien.",
      "Bewertung des Sozialverhaltens anhand gesammelter Daten.",
      "Verpﬂichtende Nutzung von KI in sozialen Diensten"
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "Social Scoring umfasst systematische Personeneinstufung (B) und Bewertung des Sozialverhaltens (C). Es geht nicht um Social Media Marketing (A) oder verpflichtende KI-Nutzung (D).",
    "carrot_comment": "Social Scoring ist wie das Sortieren von Gemüse nach Aussehen - kann unfair werden! 🥕📊"
  },
  {
    "id": 25,
    "type": "Multiple-Choice",
    "question": "Welche Anforderungen gibt es für die Transparenz von KI-Systemen? (1+)",
    "options": [
      "Das System muss alle Entscheidungen für die betroﬀenen Personen erklärbar machen.",
      "Die Nutzer müssen über die Nutzung von KI informiert werden.",
      "Es muss eine detaillierte Erklärung der Trainingsdaten veröﬀentlicht werden.",
      "Die KI-Algorithmen müssen oﬀengelegt werden."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Transparenz erfordert erklärbare Entscheidungen (A) und Information der Nutzer über KI-Einsatz (B). Vollständige Datenoffenlegung (C) oder Algorithmus-Preisgabe (D) sind nicht gefordert.",
    "carrot_comment": "Transparenz ist wie ein Glashaus für Karotten - man soll sehen können, was passiert! 🗺️🥕"
  },
  {
    "id": 24,
    "type": "Single-Choice",
    "question": "Welche Branche wird als besonders risikobehaftet angesehen, wenn es um den Einsatz von Hochrisiko-KI-Systemen geht? (1+)",
    "options": [
      "Einzelhandel",
      "Gastronomie",
      "Gesundheitswesen",
      "Reisebüro"
    ],
    "correct_answers": [
      "C"
    ]
  },
  {
    "id": 25,
    "type": "Multiple-Choice",
    "question": "Welche Rolle spielt die menschliche Aufsicht bei Hochrisiko-KI-Systemen? (1+)",
    "options": [
      "Sicherstellung, dass die Entscheidungen des Systems überprüft werden können.",
      "Verpﬂichtung, das System alle 6 Monate abzuschalten.",
      "Nur bei technischen Problemen erforderlich.",
      "Kontrolle und Notfallübersteuerung des Systems bei Bedarf."
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 26,
    "type": "Multiple-Choice",
    "question": "Was bedeutet \"Stand der Technik\"? (1+)",
    "options": [
      "Verpﬂichtung zur Nutzung der neuesten Technologie.",
      "Stetige Weiterentwicklung der eingesetzten Algorithmen.",
      "Orientierung an allgemein anerkannten Technologien.",
      "Nutzung nur proprietärer Technologien."
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "'Stand der Technik' bedeutet stetige Weiterentwicklung der Algorithmen (B) und Orientierung an allgemein anerkannten Technologien (C). Es verlangt nicht die neueste Technologie (A) oder nur proprietäre Lösungen (D).",
    "carrot_comment": "Wie ein Gemüsegarten! 🥕 Man nutzt bewährte Methoden und entwickelt sie stetig weiter - nicht immer das Neuste vom Neuesten! 🌱"
  },
  {
    "id": 27,
    "type": "Multiple-Choice",
    "question": "Welche Sanktionen können bei Verstößen gegen die KI-Verordnung verhängt werden? (1+)",
    "options": [
      "Geldstrafen bis zu 35 Millionen Euro.",
      "Geldstrafen bis zu 7 % des weltweiten Jahresumsatzes.",
      "Verbot des Vertriebs des betroﬀenen KI-Systems.",
      "Freiheitsstrafe für die Verantwortlichen."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Sanktionen umfassen hohe Geldstrafen bis 35 Mio. Euro (A) oder 7% des Jahresumsatzes (B) sowie Vertriebsverbote (C). Freiheitsstrafen (D) sind nicht in der KI-Verordnung vorgesehen.",
    "carrot_comment": "Autsch! Das sind saftige Strafen! 🥕💸 Besser vorher gut planen, als nachher eine bittere Karotte zu bekommen! 😬"
  },
  {
    "id": 28,
    "type": "Multiple-Choice",
    "question": "Welche Maßnahmen können bei wiederholten Verstößen gegen die Vorschriften der KI- Verordnung ergriﬀen werden? (1+)",
    "options": [
      "Zwangsschließung des Unternehmens.",
      "Verpﬂichtung zu Nachschulungen und Aufklärungsmaßnahmen.",
      "Anordnung zur Überarbeitung des KI-Systems.",
      "Öﬀentliches Bekanntmachen der Verstöße."
    ],
    "correct_answers": [
      "B",
      "C",
      "D"
    ],
    "explanation": "Bei Wiederholungsverstößen gibt es Nachschulungen (B), Systemüberarbeitungen (C) und öffentliche Bekanntmachung (D). Zwangsschließung (A) ist nicht vorgesehen.",
    "carrot_comment": "Zweite Chance für bessere Ernte! 🥕📚 Lernen, verbessern und transparent sein - das ist der Weg zum perfekten Gemüsegarten! 🌟"
  },
  {
    "id": 29,
    "type": "Multiple-Choice",
    "question": "Welche Rechte haben Dritte im Zusammenhang mit der Nutzung von Hochrisiko-KI-Systemen? (1+)",
    "options": [
      "Recht auf Erklärung der Entscheidung bei betroﬀenen Personen.",
      "Recht auf Beschwerde bei der Marktüberwachungsbehörde.",
      "Recht auf Einsicht in die technische Dokumentation des KI-Systems.",
      "Recht auf Entschädigung bei erlittenen Schäden durch das KI-System."
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "Betroffene haben Recht auf Entscheidungserklärung (A), Beschwerde bei Behörden (B) und Entschädigung bei Schäden (D). Technische Dokumentation ist nicht für Dritte zugänglich (C).",
    "carrot_comment": "Deine Rechte sind wie dein Gemüsegarten - du darfst wissen, was drin ist und dich beschweren, wenn die Ernte schlecht ist! 🥕⚖️"
  },
  {
    "id": 30,
    "type": "Multiple-Choice",
    "question": "Welche Pﬂichten haben die Mitgliedstaaten in Bezug auf die Einrichtung von nationalen Behörden? (1+)",
    "options": [
      "Benennung von mindestens einer notiﬁzierenden Behörde.",
      "Benennung von mindestens zwei Marktüberwachungsbehörden.",
      "Einrichtung einer zentralen Anlaufstelle für die Einhaltung der Vorschriften.",
      "Einrichtung einer Behörde für die Bewertung von Datenschutzverstößen."
    ],
    "correct_answers": [
      "A",
      "C"
    ],
    "explanation": "Mitgliedstaaten müssen eine notifizierende Behörde (A) und eine zentrale Anlaufstelle (C) einrichten. Zwei Marktüberwachungsbehörden (B) oder reine Datenschutzbehörden (D) sind nicht gefordert.",
    "carrot_comment": "Organisation ist wie Gartenpflege! 🥕🏛️ Jedes Land braucht seine Struktur - eine Behörde zum Melden, eine als zentrale Anlaufstelle! 📋"
  },
  {
    "id": 31,
    "type": "Multiple-Choice",
    "question": "Welche Aufgaben hat die Marktüberwachungsbehörde? (1+)",
    "options": [
      "Kontrolle der Einhaltung der KI-Verordnung nach Markteinführung.",
      "Verantwortung für die Überwachung der Nutzung von Hochrisiko-KI-Systemen.",
      "Durchführung der ex-ante Konformitätsbewertung.",
      "Unterstützung der Anbieter bei der Entwicklung von neuen KI-Systemen."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Die Marktüberwachungsbehörde kontrolliert die Einhaltung nach Markteinführung (A) und überwacht Hochrisiko-KI-Systeme (B). Ex-ante Bewertung (C) und Entwicklungsunterstützung (D) sind nicht ihre Aufgaben.",
    "carrot_comment": "Wie ein Gärtner, der nach der Ernte kontrolliert! 🥕👀 Die Marktüberwachung prüft, ob alles regelkonform wächst und gedeiht! 🔍"
  },
  {
    "id": 32,
    "type": "Multiple-Choice",
    "question": "Welche Aufgaben und Ziele verfolgen KI-Reallabore? (1+)",
    "options": [
      "Bereitstellung von ﬁnanzieller Unterstützung für Start-ups.",
      "Unterstützung bei der Marktüberwachung von Hochrisiko-KI-Systemen.",
      "Durchführung von Tests zur Einhaltung der gesetzlichen Vorschriften.",
      "Förderung der Forschung und Entwicklung neuer KI-Technologien."
    ],
    "correct_answers": [
      "C",
      "D"
    ],
    "explanation": "KI-Reallabore führen Gesetzes-Compliance-Tests durch (C) und fördern Forschung und Entwicklung (D). Finanzierung von Start-ups (A) oder Marktüberwachung (B) sind nicht ihre Hauptziele.",
    "carrot_comment": "Reallabore sind wie Versuchsgärten! 🥕🧪 Hier wird getestet und geforscht, bis die perfekte Karotte wächst - sicher und legal! 🌱✅"
  },
  {
    "id": 33,
    "type": "Multiple-Choice",
    "question": "Was müssen Anbieter von KI-Modellen mit allgemeinem Sicherheitsrisiko im Zusammenhang mit der Nutzung der Modelle berücksichtigen? (1+)",
    "options": [
      "Alle Sicherheitsrisiken im Zusammenhang mit dem Einsatz der Modelle zu identiﬁzieren.",
      "Die Modelle regelmäßig an die Öﬀentlichkeit weiterzugeben",
      "Die Entwicklung neuer Modelle ausschließlich unter Aufsicht einer Behörde durchzuführen.",
      "Geeignete technische und organisatorische Maßnahmen zum Schutz der Nutzer zu ergreifen."
    ],
    "correct_answers": [
      "A",
      "D"
    ],
    "explanation": "Anbieter müssen Sicherheitsrisiken identifizieren (A) und geeignete Schutzmaßnahmen ergreifen (D). Öffentliche Weitergabe (B) oder behördliche Aufsicht bei der Entwicklung (C) sind nicht gefordert.",
    "carrot_comment": "Sicherheit first! 🥕🛡️ Wie beim Gärtnern - erst die Schädlinge erkennen, dann die richtigen Schutzmaßnahmen anwenden! 🌿"
  },
  {
    "id": 34,
    "type": "Multiple-Choice",
    "question": "Welche Anforderungen gelten für die CE-Kennzeichnung von Hochrisiko-KI-Systemen? (1+)",
    "options": [
      "Die CE-Kennzeichnung muss gut sichtbar, leserlich und dauerhaft an Hochrisiko-KI-Systemen angebracht werden",
      "Die Identiﬁzierungsnummer der für die Konformitätsbewertung zuständigen notiﬁzierten Stelle muss gegebenenfalls hinzugefügt werden.",
      "Eine digitale CE-Kennzeichnung ist bei digitalen Hochrisiko-KI-Systemen nicht erlaubt.",
      "Die CE-Kennzeichnung kann auch auf der Verpackung oder der beigefügten Dokumentation angebracht werden, wenn die Art des Systems dies nicht zulässt"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "CE-Kennzeichnung muss sichtbar und dauerhaft sein (A), Identifizierungsnummer hinzufügen (B) und kann auf Verpackung stehen, wenn am System nicht möglich (D). Digitale Kennzeichnung ist erlaubt (C ist falsch).",
    "carrot_comment": "Das CE-Zeichen ist wie ein Gütesiegel für Karotten! 🥕✅ Gut sichtbar und dauerhaft - damit jeder weiß, dass es sicher ist! 🏷️"
  },
  {
    "id": 34,
    "type": "Multiple-Choice",
    "question": "Welche Inhalte müssen in der Grundrechte-Folgenabschätzung für Hochrisiko-KI-Systeme enthalten sein? (1+)",
    "options": [
      "Beschreibung des Verfahrens zur Nutzung des Systems im Einklang mit seiner Zweckbestimmung.",
      "Kategorien der betroﬀenen natürlichen Personen und Personengruppen.",
      "Beschreibung der Maßnahmen zur menschlichen Aufsicht.",
      "Beschreibung der Entwicklungsdauer des KI-Systems."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Die Grundrechte-Folgenabschätzung muss Nutzungsverfahren (A), betroffene Personengruppen (B) und menschliche Aufsicht (C) beschreiben. Entwicklungsdauer (D) ist nicht gefordert.",
    "carrot_comment": "Grundrechte sind wie Bodennährstoffe! 🥕⚖️ Man muss genau wissen, wer betroffen ist und wie geschützt wird - kein Gemüsegarten ohne Plan! 📋"
  },
  {
    "id": 35,
    "type": "Multiple-Choice",
    "question": "Welche Pﬂichten hat der Betreiber nach Durchführung der Grundrechte-Folgenabschätzung? (1+)",
    "options": [
      "Es ist keine weitere Maßnahme erforderlich, wenn die erste Verwendung abgeschlossen ist.",
      "Die Ergebnisse müssen der Marktüberwachungsbehörde mitgeteilt werden.",
      "Der Betreiber muss die Folgenabschätzung aktualisieren, wenn sich relevante Elemente ändern.",
      "Die Ergebnisse müssen auf der Website des Unternehmens veröﬀentlicht werden."
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "Nach der Grundrechte-Folgenabschätzung müssen Ergebnisse der Marktüberwachung mitgeteilt (B) und bei Änderungen aktualisiert werden (C). Keine Pflicht zur Veröffentlichung (D) oder Unterlassen weiterer Maßnahmen (A).",
    "carrot_comment": "Wie beim Gärtnern - nach der ersten Prüfung kommt die Nachsorge! 🥕📋 Behörden informieren und bei Änderungen updaten! 🔄"
  },
  {
    "id": 42,
    "type": "Multiple-Choice",
    "question": "Welche Maßnahmen gehören zu den Technisch-Organisatorischen Maßnahmen (TOMs) zur Risikominimierung? (1+)",
    "options": [
      "Implementierung von Zugangskontrollen",
      "Schulungen für die Nutzer des KI-Systems",
      "Veröﬀentlichung des gesamten Quellcodes",
      "Datenverschlüsselung zur Risikominimierung"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "Technisch-organisatorische Maßnahmen umfassen Zugangskontrollen (A), Nutzerschulungen (B) und Datenverschlüsselung (D). Vollständige Quellcode-Veröffentlichung (C) ist meist kontraproduktiv für die Sicherheit.",
    "carrot_comment": "TOMs sind wie ein Schutz-Set für den Gemüsegarten! 🥕🛡️ Zugang kontrollieren, alle schulen und Daten verschlüsseln - so bleibt die Ernte sicher! 🔒"
  },
  {
    "id": 43,
    "type": "Multiple-Choice",
    "question": "Was ist das Hauptziel des Risikomanagements? (1+)",
    "options": [
      "Identiﬁkation und Bewertung potenzieller Risiken.",
      "Qualitätssicherung und Erwartungsmanagement.",
      "Vermeidung jeglicher gesetzlicher Vorgaben.",
      "Maximierung des Geschäftswerts."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Risikomanagement zielt auf Identifikation und Bewertung von Risiken (A) sowie Qualitätssicherung (B) ab. Es geht nicht um Gesetzesvermeidung (C) oder primäre Gewinnmaximierung (D).",
    "carrot_comment": "Risikomanagement ist wie vorausschauende Gartenplanung! 🥕📈 Probleme früh erkennen und Qualität sichern - dann wird die Ernte perfekt! 🌟"
  },
  {
    "id": 44,
    "type": "Multiple-Choice",
    "question": "Welche Schritte gehören zur Risikoidentiﬁkation in KI-Projekten? (1+)",
    "options": [
      "Untersuchung des Anwendungsbereichs des Systems",
      "Überprüfung des Algorithmus auf Bias",
      "Identiﬁkation von möglichen rechtlichen Auswirkungen",
      "Analyse der Projektkosten"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Risikoidentifikation umfasst Anwendungsbereich-Untersuchung (A), Bias-Prüfung (B) und rechtliche Aspekte (C). Projektkosten (D) gehören eher zum Finanzmanagement als zur Risikoidentifikation.",
    "carrot_comment": "Risikosuche ist wie Gärtnerei! 🥕🔍 Wo wird's gepflanzt, ist was schief, was sagt das Gesetz? Nur die Kosten zählen hier nicht! 💰❌"
  },
  {
    "id": 45,
    "type": "Multiple-Choice",
    "question": "Welche Risiken sind bei der Nutzung von KI-Systemen häuﬁg zu beachten? (1+)",
    "options": [
      "Erhöhte Genauigkeit und Zuverlässigkeit von Entscheidungen",
      "Mangelnde Transparenz der Entscheidungsprozesse",
      "Keine Notwendigkeit von menschlicher Überwachung",
      "Verzerrungen und Diskriminierung durch unzureichende Trainingsdaten (Bias)"
    ],
    "correct_answers": [
      "B",
      "D"
    ],
    "explanation": "Hauptrisiken sind mangelnde Transparenz (B) und Bias durch schlechte Trainingsdaten (D). Erhöhte Genauigkeit (A) ist ein Vorteil, nicht ein Risiko. Menschliche Überwachung ist meist nötig (C falsch).",
    "carrot_comment": "Wie bei schlecht gepflegten Karotten! 🥕⚠️ Intransparenz und schlechte 'Erde' (Trainingsdaten) führen zu krummen Ergebnissen! 🥴"
  },
  {
    "id": 46,
    "type": "Multiple-Choice",
    "question": "Welche Maßnahmen sind sinnvoll, um Qualitätsmanagementsprozesse im Risikomanagement von KI-Systemen zu gewährleisten? (1+)",
    "options": [
      "Nutzung ausschließlich selbstentwickelter Algorithmen",
      "Entwicklung eines umfassenden Testplans zur Validierung des Systems",
      "Laufende Überprüfung der Relevanz und Aktualität der Daten",
      "Ignorieren von Ausreißern in den Trainingsdaten"
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "Qualitätsmanagement erfordert umfassende Testpläne (B) und laufende Datenüberprüfung (C). Nur selbstentwickelte Algorithmen (A) und Ignorieren von Ausreißern (D) sind nicht zielführend.",
    "carrot_comment": "Qualität braucht ständige Pflege! 🥕✨ Gute Tests und frische Daten sind wie regelmäßiges Gießen - essentiell für perfekte Karotten! 💧"
  },
  {
    "id": 47,
    "type": "Multiple-Choice",
    "question": "Welche ethischen Prinzipien sind besonders wichtig bei der Entwicklung und Implementierung von KI-Systemen? (1+)",
    "options": [
      "Maximierung des Proﬁts ohne Rücksicht auf die Konsequenzen",
      "Transparenz und Nachvollziehbarkeit",
      "Nicht-Diskriminierung und Fairness",
      "Einhaltung der Privatsphäre"
    ],
    "correct_answers": [
      "B",
      "C",
      "D"
    ],
    "explanation": "Wichtige ethische Prinzipien sind Transparenz (B), Fairness ohne Diskriminierung (C) und Datenschutz (D). Reine Profitmaximierung ohne Ethik (A) widerspricht verantwortlicher KI-Entwicklung.",
    "carrot_comment": "Ethik ist das Fundament jeden guten Gartens! 🥕❤️ Transparent, fair und privat - so wächst Vertrauen wie schöne Karotten! 🌱🤝"
  },
  {
    "id": 48,
    "type": "Multiple-Choice",
    "question": "Welche Maßnahmen helfen, ethische Risiken in KI-Projekten zu minimieren? (1+)",
    "options": [
      "Automatisierter Entscheidungsprozess ohne menschliches Eingreifen",
      "Durchführung von Bias-Tests und fairer Datenüberprüfung",
      "Schulung der Entwickler in ethischen Grundsätzen",
      "Reduktion der Datenqualität, um schnelle Ergebnisse zu erzielen"
    ],
    "correct_answers": [
      "B",
      "C"
    ],
    "explanation": "Ethische Risikominimierung erfolgt durch Bias-Tests und faire Datenprüfung (B) sowie Entwicklerschulungen (C). Vollautomatisierung ohne menschliche Kontrolle (A) und schlechte Datenqualität (D) erhöhen ethische Risiken.",
    "carrot_comment": "Ethik braucht Aufmerksamkeit und Wissen! 🥕🧠 Bias-Tests sind wie Bodenprüfung, Schulungen wie Gärtner-Ausbildung - beides essentiell! 🎓"
  },
  {
    "id": 49,
    "type": "Multiple-Choice",
    "question": "Was sind ethische Herausforderungen beim Einsatz von KI im Bereich Personalwesen (HR)? (1+)",
    "options": [
      "Diskriminierung durch Verzerrungen in den Trainingsdaten",
      "Verbesserung der Objektivität und Transparenz bei Entscheidungen",
      "Automatisierte Entscheidungen ohne Beachtung des Datenschutzes",
      "Vermeidung von subjektiven Entscheidungen durch KI"
    ],
    "correct_answers": [
      "A",
      "C"
    ],
    "explanation": "Ethische Herausforderungen im HR sind Diskriminierung durch Bias (A) und Datenschutzverletzungen bei automatisierten Entscheidungen (C). Objektivitätsverbesserung (B) und Subjektivitätsvermeidung (D) sind Vorteile, nicht Herausforderungen.",
    "carrot_comment": "KI im Personalwesen ist heikel! 🥕💼 Bias und Datenschutz sind wie Schädlinge - schnell da und schwer zu entfernen! Aufpassen! ⚠️"
  },
  {
    "id": 50,
    "type": "Multiple-Choice",
    "question": "Was sind Bestandteile eines eﬀektiven Risikomanagements für KI-Systeme? (1+)",
    "options": [
      "Identiﬁzierung und -analyse von Risiken",
      "Ausschluss von Risikobetrachtungen bei agilen Entwicklungsansätzen",
      "Regelmäßige Überwachung und Anpassung der Risikostrategien",
      "Risikobewertung anhand von Eintrittswahrscheinlichkeit und Schwere der Konsequenzen"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ],
    "explanation": "Effektives Risikomanagement umfasst Risikoidentifikation (A), regelmäßige Überwachung (C) und Bewertung nach Wahrscheinlichkeit und Schwere (D). Risikoausschluss bei agilen Methoden (B) ist kontraproduktiv.",
    "carrot_comment": "Risikomanagement ist wie Gärtnern im Jahreskreis! 🥕🗺 Erkennen, überwachen, bewerten - immer wieder! Nur so wird die Ernte sicher! 🌞"
  },
  {
    "id": 51,
    "type": "Multiple-Choice",
    "question": "Was sind Bestandteile eines eﬀektiven Risikomanagement-Prozesses für KI-Systeme? (1+)",
    "options": [
      "Risikodokumentation und -analyse.",
      "Regelmäßige Überwachung und Anpassung der Risikostrategien.",
      "Ausschluss von Risikobetrachtungen bei agilen Entwicklungsansätzen.",
      "Förderung des Endbenutzers zur Nutzung des Systems."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Effektives Risikomanagement erfordert Dokumentation und Analyse (A) sowie regelmäßige Überwachung und Anpassung (B). Risikoausschluss bei agilen Methoden (C) und Nutzerförderung (D) sind nicht Teil des Risikomanagements.",
    "carrot_comment": "Wie ein Gartentagebuch! 🥕📝 Alles dokumentieren, regelmäßig kontrollieren und anpassen - so gedeihen Karotten sicher! 🔄"
  },
  {
    "id": 52,
    "type": "Multiple-Choice",
    "question": "Wie kann die Transparenz eines KI-Systems verbessert werden? (1+)",
    "options": [
      "Erstellung von Erklärungen zu den Entscheidungen des Systems.",
      "Schulung der Endbenutzer zur Nutzung des Systems ohne jegliche Erklärungen",
      "Dokumentation der verwendeten Trainingsdaten und Algorithmen.",
      "Einsatz von Black Box Modellen zur Erhöhung der Genauigkeit ohne Berücksichtigung der Nachvollziehbarkeit."
    ],
    "correct_answers": [
      "A",
      "C"
    ],
    "explanation": "Transparenz wird durch Entscheidungserklärungen (A) und Dokumentation von Daten/Algorithmen (C) verbessert. Schulungen ohne Erklärungen (B) und Black-Box-Modelle (D) verringern Transparenz.",
    "carrot_comment": "Transparenz ist wie ein Glashaus! 🥕🔎 Alles sichtbar machen - Entscheidungen erklären und dokumentieren, dann vertraut jeder der Karotte! 🏭"
  },
  {
    "id": 53,
    "type": "Multiple-Choice",
    "question": "Welche ethischen Fragen stellt die KI-Verordnung in Bezug auf die Nutzung von Hochrisiko-KI- Systemen? (1+)",
    "options": [
      "Die Verordnung verlangt ein angemessenes Maß an Genauigkeit, Robustheit und Cybersicherheit während des gesamten Lebenszykus.",
      "Die Qualität der Datensätze soll sicherstellen, dass keine diskriminierenden Entscheidungen getroﬀen werden.",
      "Es besteht die Verpﬂichtung zur Erhöhung der Proﬁtmaximierung des Unternehmens durch die KI- Implementierung.",
      "Die Verordnung ermöglicht Betroﬀenen einen uneingeschränkten Zugang zu den Trainingsdaten der verwendeten KI."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Die KI-Verordnung fordert Genauigkeit, Robustheit und Cybersicherheit (A) sowie diskriminierungsfreie Datenqualität (B). Profitmaximierung (C) und uneingeschränkter Datenzugang (D) sind nicht gefordert.",
    "carrot_comment": "Ethik bedeutet verantwortliches Gärtnern! 🥕⚖️ Sichere, robuste und faire Karotten - keine Diskriminierung im Gemüsebeet! 🤝"
  },
  {
    "id": 54,
    "type": "Multiple-Choice",
    "question": "Welche Risiken bestehen laut KI-Verordnung für die Durchsetzung der Antidiskriminierungsanforderungen? (1+)",
    "options": [
      "Die Unbestimmtheit der Anforderungen an die Qualität der Trainingsdaten kann die behördliche Überwachung erschweren.",
      "Marktüberwachungsbehörden haben uneingeschränkten Zugang zum Quellcode, um Diskriminierungsursachen vollständig zu erkennen.",
      "Es gibt Schwierigkeiten, die Einhaltung der Anforderungen an Datensätze zu überprüfen, da diese unzureichend präzisiert sind.",
      "Es fehlen klar deﬁnierte Bewertungskriterien für „faire“ Daten."
    ],
    "correct_answers": [
      "A",
      "D"
    ],
    "explanation": "Durchsetzungsrisiken sind unbestimmte Qualitätsanforderungen für behördliche Überwachung (A) und fehlende klare Kriterien für faire Daten (D). Uneingeschränkter Quellcode-Zugang (B) besteht nicht, und C ist eine Wiederholung von A.",
    "carrot_comment": "Unklare Regeln sind wie schwammige Gärtner-Anweisungen! 🥕🤷 Ohne klare Kriterien für 'gute Erde' wird's schwierig zu kontrollieren! 😕"
  },
  {
    "id": 55,
    "type": "Multiple-Choice",
    "question": "Welche Kritikpunkte könnten bezüglich der Durchsetzung der KI-Verordnung vertretbar sein? (1+)",
    "options": [
      "Die Anforderungen an die Datenqualität sind unbestimmt, was zu einem Mangel an Rechtssicherheit führt.",
      "Die Marktüberwachungsbehörden könnten mit der Durchsetzung der Anforderungen überfordert sein.",
      "Die Verordnung stellt keine Anforderungen an die Transparenz der KI-Systeme.",
      "Der Zugang zu relevanten Dokumenten ist den von Diskriminierung Betroﬀenen uneingeschränkt gestattet."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Berechtigte Kritikpunkte sind unbestimmte Datenanforderungen mit mangelnder Rechtssicherheit (A) und mögliche Überforderung der Behörden (B). Die Verordnung stellt sehr wohl Transparenzanforderungen (C falsch), uneingeschränkter Dokumentenzugang (D) besteht nicht.",
    "carrot_comment": "Kritik kann konstruktiv sein! 🥕💬 Unklare Regeln und überforderte Gärtner sind echte Probleme - man braucht klare Anleitungen! 📝"
  },
  {
    "id": 56,
    "type": "Multiple-Choice",
    "question": "Welche Herausforderungen bestehen bei der Verhinderung mittelfeiner Diskriminierung durch Hochrisiko-KI-Systeme? (1+)",
    "options": [
      "Mittelfeiner Diskriminierung entsteht durch Stellvertreter-Variablen, die Korrelationen zu geschützten Merkmalen aufweisen.",
      "Menschliche Entscheidungsträger können oft nicht erkennen, dass bestimmte Variablen Diskriminierung verursachen.",
      "Die KI-Verordnung macht keine Vorgaben dazu, welche Art von Verzerrungen zu vermeiden sind.",
      "Die KI-Verordnung verlangt, dass alle potenziell diskriminierenden Korrelationen entfernt werden."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Herausforderungen sind Stellvertreter-Variablen mit versteckten Korrelationen (A), schwer erkennbare diskriminierende Variablen (B) und fehlende spezifische Vorgaben zu Verzerrungsarten (C). Vollständige Korrelationsentfernung (D) wird nicht verlangt.",
    "carrot_comment": "Versteckte Diskriminierung ist wie Unkraut zwischen den Karotten! 🥕🌿 Schwer zu erkennen und noch schwerer zu entfernen - braucht viel Aufmerksamkeit! 🔍"
  },
  {
    "id": 57,
    "type": "Multiple-Choice",
    "question": "Welche möglichen negativen Folgen könnten die umfangreichen bürokratischen Anforderungen für die europäische KI-Branche haben? (1+)",
    "options": [
      "Die strengen Regulierungen könnten den europäischen Binnenmarkt international schwächen, anstatt ihn zu stärken.",
      "Das Mikromanagement der Datenverwaltung schränkt die Flexibilität zur Entscheidungsﬁndung im Einzelfall ein.",
      "Die umfangreichen Anforderungen erleichtern kleinen und mittelständischen Unternehmen in der EU den Markteintritt.",
      "Kleine und mittelständische Unternehmen in der EU könnten im internationalen Wettbewerb durch die hohen Compliance-Kosten benachteiligt werden."
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ],
    "explanation": "Negative Folgen können internationale Schwächung (A), eingeschränkte Flexibilität durch Mikromanagement (B) und Benachteiligung von KMU durch hohe Compliance-Kosten (D) sein. Markteintritt wird nicht erleichtert (C falsch).",
    "carrot_comment": "Zu viele Regeln können den Garten ersticken! 🥕📜 Wenn Bürokratie überhand nimmt, haben kleine Gärtner keine Chance gegen große! 🏢💰"
  },
  {
    "id": 58,
    "type": "Multiple-Choice",
    "question": "Welche wichtigen Schritte sind bei der Datenaufbereitung für maschinelles Lernen zu beachten? (1+)",
    "options": [
      "Anonymisierung der Daten, um den Datenschutz zu gewährleisten.",
      "Überprüfung der Daten auf Vollständigkeit und Konsistenz.",
      "Kategorisierung der Daten in sinnvolle Klassen.",
      "Einsatz unsicherer Datenquellen zur Verbesserung der Vielfalt."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ],
    "explanation": "Wichtige Schritte sind Anonymisierung für Datenschutz (A), Vollständigkeits- und Konsistenzprüfung (B) und sinnvolle Kategorisierung (C). Unsichere Datenquellen (D) verschlechtern die Datenqualität.",
    "carrot_comment": "Datenaufbereitung ist wie Boden vorbereiten! 🥕🌾 Anonymisieren, prüfen, sortieren - nur so wächst später was Gescheites! Schlechte Samen bringen nichts! 🌱"
  },
  {
    "id": 61,
    "type": "Multiple-Choice",
    "question": "Was versteht man unter Datenaufbereitung im Kontext des Datenmanagements? (1+)",
    "options": [
      "Säubern, Transformieren und Umstrukturieren der Rohdaten, um sie für die Analyse nutzbar zu machen.",
      "Verschlüsselung der Daten für die sichere Übertragung.",
      "Einsatz von Daten ohne Anpassung an die Anforderungen eines Modells.",
      "Erstellen von Duplikaten der Rohdaten zur Sicherstellung der Verfügbarkeit."
    ],
    "correct_answers": [
      "A",
      "B"
    ],
    "explanation": "Datenaufbereitung umfasst Säubern, Transformieren und Strukturieren von Rohdaten (A) sowie Verschlüsselung für sichere Übertragung (B). Unangepasste Daten (C) und reine Duplikation (D) sind nicht Teil der Aufbereitung.",
    "carrot_comment": "Datenaufbereitung ist wie Karottenputzen! 🥕🧠 Waschen, schneiden, für den Topf vorbereiten - nur so wird's lecker und sicher! 🍲"
  },
  {
    "id": 62,
    "type": "Multiple-Choice",
    "question": "Welche potenziellen Risiken bestehen bei der Datenbeschaﬀung für KI-Systeme? (1+)",
    "options": [
      "Rechtliche Risiken bei der Nutzung von Daten ohne Einwilligung.",
      "Die Gefahr, dass die verwendeten Daten Verzerrungen (Bias) enthalten.",
      "Die Verwendung ausschließlich synthetischer Daten, um Kosten zu sparen.",
      "Erhöhung der Datenqualität durch Integration vieler Quellen."
    ],
    "correct_answers": [
      "A",
      "B"
    ]
  },
  {
    "id": 63,
    "type": "Multiple-Choice",
    "question": "Welche Konsequenzen kann schlechte Datenqualität für KI-gestützte Systeme haben? (1+)",
    "options": [
      "Erhöhung der Rechenleistung und damit der Betriebskosten.",
      "Verbesserung der Fairness der KI-Entscheidungen.",
      "Verminderte Fähigkeit des Modells, aus den Daten zu lernen.",
      "Fehlerhafte Ergebnisse der KI-Modelle."
    ],
    "correct_answers": [
      "C",
      "D"
    ]
  },
  {
    "id": 64,
    "type": "Single-Choice",
    "question": "Was versteht man unter Datenaufbereitung? (1+)",
    "options": [
      "Säubern, transformieren und umstrukturieren der Rohdaten, um sie für die Analyse nutzbar zu machen",
      "Verschlüsselung der Daten für die sichere Übertragung",
      "Einsatz von Daten ohne Anpassung an die Anforderungen des Modells",
      "Erstellen von Duplikaten der Rohdaten zur Sicherstellung der Verfügbarkeit"
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 65,
    "type": "Multiple-Choice",
    "question": "Welche Grundsätze sollten bei der Datenhaltung beachtet werden, um den Datenschutz zu gewährleisten? (1+)",
    "options": [
      "Speicherung aller verfügbaren Daten zur maximalen Nutzbarkeit.",
      "Verschlüsselung von personenbezogenen Daten während der Speicherung.",
      "Minimalprinzip: Es sollen nur die Daten gespeichert werden, die wirklich notwendig sind.",
      "Alle Mitarbeitenden sollten Zugang zu sämtlichen Daten erhalten, um die Zusammenarbeit zu fördern."
    ],
    "correct_answers": [
      "B",
      "C"
    ]
  },
  {
    "id": 66,
    "type": "Multiple-Choice",
    "question": "Welche Risiken entstehen, wenn alle Prinzipien der verantwortungsvollen Datennutzung nicht eingehalten werden? (1+)",
    "options": [
      "Rechtliche Konsequenzen, wie Bußgelder und Sanktionen.",
      "Verminderte Qualität und Geschwindigkeit der KI-Modelle.",
      "Reduzierte Kosten für Datenverarbeitung und Speicherung.",
      "Erhöhte Gefahr von Datenschutzverletzungen und Datenmissbrauch."
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 67,
    "type": "Multiple-Choice",
    "question": "Welche Schritte sollten bei einem Datenschutzvorfall gemäß der DS-GVO beachtet werden? (1+)",
    "options": [
      "Ermittlung des Sachverhalts und Feststellung, ob personenbezogene Daten betroﬀen sind.",
      "Einleitung von Gegenmaßnahmen, um weiteren Schaden zu verhindern.",
      "Unverzügliche Durchführung der Löschung aller Daten, ohne Prüfung der Notwendigkeit.",
      "Automatisierte Weitergabe des Vorfalls an alle Mitarbeitenden ohne Filter."
    ],
    "correct_answers": [
      "A",
      "B"
    ]
  },
  {
    "id": 68,
    "type": "Multiple-Choice",
    "question": "Welche Pﬂichten haben Verantwortliche bei einem Datenschutzvorfall? (1+)",
    "options": [
      "Schweigen über den Vorfall, um Imageschaden zu vermeiden.",
      "Abwarten, bis eine externe Aufsichtsbehörde den Vorfall untersucht, bevor Maßnahmen ergriﬀen werden.",
      "Benachrichtigung der betroﬀenen Personen bei hohem Risiko.",
      "Meldung an die Aufsichtsbehörde innerhalb von 72 Stunden."
    ],
    "correct_answers": [
      "C",
      "D"
    ]
  },
  {
    "id": 69,
    "type": "Multiple-Choice",
    "question": "Was gehört zum Inhalt einer Meldung an die Aufsichtsbehörde im Falle eines Datenschutzvorfalls? (1+)",
    "options": [
      "Art der Verletzung und die wahrscheinlichen Folgen.",
      "Name und Kontaktdaten des Datenschutzbeauftragten.",
      "Beschreibung der Gegenmaßnahmen zur Behebung der Verletzung.",
      "Information über die nächsten geplanten Marketingkampagnen des Unternehmens."
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 70,
    "type": "Single-Choice",
    "question": "Welche der folgenden Maßnahmen ist wichtig für die Datenbeschaﬀung in einem KI-Projekt? (1+)",
    "options": [
      "Die Verwendung zutreﬀender Daten ohne Bezug zur Anwendung.",
      "Beschaﬀung relevanter und repräsentativer Daten, die zum Anwendungsfall passen.",
      "Verwendung nur von historischen Daten ohne Rücksicht auf Aktualität.",
      "Keine Prüfung der Herkunft der Daten notwendig."
    ],
    "correct_answers": [
      "B"
    ]
  },
  {
    "id": 71,
    "type": "Single-Choice",
    "question": "Welche Herausforderungen gibt es bei der Datenbeschaﬀung für KI-Projekte? (1+)",
    "options": [
      "Sicherstellung, dass die Daten gesetzeskonform gesammelt und verwendet werden.",
      "Die einfache Zugänglichkeit aller benötigten Daten.",
      "Die Erfassung von beliebigen Daten ohne Dokumentation.",
      "Daten stehen immer ohne rechtliche Einschränkungen zur Verfügung."
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 72,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen sind Teil eines Datenschutzmanagementsystems, das Unternehmen dabei unterstützt, ein datenschutzkonformes System zu gestalten? (1+)",
    "options": [
      "Festlegung von Geschäftsstrukturen basierend auf Umsatz.",
      "Einbindung von Datenschutz in KI-Projekte.",
      "Optimierung der Marketingstrategie.",
      "Erstellung einer Datenschutz-Folgenabschätzung nach Art. 35 DSGVO."
    ],
    "correct_answers": [
      "B",
      "D"
    ]
  },
  {
    "id": 73,
    "type": "Single-Choice",
    "question": "Was beschreibt eine gängige Herausforderung bei der Zusammenstellung von Trainingsdatensätzen für KI? (1+)",
    "options": [
      "Die Anonymisierung von personenbezogenen Daten kann technisch anspruchsvoll sein.",
      "Relevante Daten sind immer frei im Internet verfügbar.",
      "Daten aus sozialen Netzwerken sind immer repräsentativ für die Gesamtbevölkerung.",
      "Es gibt keine rechtlichen Einschränkungen für die Verwendung von Trainingsdaten."
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 74,
    "type": "Single-Choice",
    "question": "Welche der folgenden Schritte ist wichtig, um die Qualität von Trainingsdaten für ein KI-Modell zu gewährleisten? (1+)",
    "options": [
      "Sicherstellung, dass die Daten die gesamte Zielpopulation repräsentieren.",
      "Maximierung der Datenmenge, ohne auf die Qualität zu achten.",
      "Verwendung von veralteten Daten, die in einem bestimmten Zeitraum gesammelt wurden.",
      "Beschränkung auf Daten aus einer einzigen Quelle, um Konsistenz zu gewährleisten."
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 75,
    "type": "Single-Choice",
    "question": "Was ist eine wichtige Maßnahme, um Verzerrungen (Bias) in Trainingsdaten zu vermeiden? (1+)",
    "options": [
      "Sicherstellen, dass die Daten eine ausgewogene Anzahl von Beispielen für alle relevanten Klassen enthalten.",
      "Verwendung nur von Daten, die aus anonymisierten Quellen stammen.",
      "Priorisierung von Daten aus großen, unstrukturierten Datenbanken.",
      "Fokussierung auf Daten, die aus einer bestimmten geograﬁschen Region stammen."
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 76,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen tragen zur Gewährleistung der Datensicherheit in einem Unternehmen bei? (1+)",
    "options": [
      "Verschlüsselung sensibler Daten während der Speicherung und Übertragung.",
      "Keine Verwendung von Firewalls oder anderen Sicherheitstools.",
      "Implementierung von Zugriﬀsrechten, um den Datenzugriﬀ nur autorisierten Nutzern zu ermöglichen.",
      "Regelmäßige Sicherheitsüberprüfungen und Updates der verwendeten Systeme."
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 77,
    "type": "Single-Choice",
    "question": "Was ist ein häuﬁger Fehler bei der Integration von Daten aus verschiedenen Quellen? (1+)",
    "options": [
      "Sicherstellung, dass alle Daten korrekt formatiert und normalisiert sind.",
      "Unzureichende Berücksichtigung von Unterschieden in der Datenqualität.",
      "Vermeidung der Datenanonymisierung zur besseren Nutzung der Daten.",
      "Verwendung nur einer Quelle, um Konsistenz zu gewährleisten."
    ],
    "correct_answers": [
      "B"
    ]
  },
  {
    "id": 78,
    "type": "Single-Choice",
    "question": "Welche Herausforderungen können beim Umgang mit unstrukturierten Daten auftreten? (1+)",
    "options": [
      "Die einfache und schnelle Verarbeitung, da keine spezielle Struktur notwendig ist.",
      "Schwierigkeit bei der Identiﬁzierung und Extraktion relevanter Informationen.",
      "Unstrukturierte Daten sind immer von hoher Qualität und zuverlässig.",
      "Unstrukturierte Daten erfordern keine speziellen Techniken zur Analyse."
    ],
    "correct_answers": [
      "B"
    ]
  },
  {
    "id": 79,
    "type": "Multiple-Choice",
    "question": "Welche Datenarten sind besonders wichtig, wenn man die Fairness von KI-Modellen sicherstellen möchte? (1+)",
    "options": [
      "Daten, die eine breite und diverse Repräsentation aller betroﬀenen Gruppen enthalten.",
      "Daten, die ausschließlich von einer einzigen Quelle oder Region stammen, um Konsistenz zu gewährleisten.",
      "Daten, die potenziell Verzerrungen (Bias) enthalten, um diese im Modell zu identiﬁzieren und zu korrigieren.",
      "Daten, die unstrukturiert und schwer zu analysieren sind, da sie das Modell herausfordern."
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 80,
    "type": "Single-Choice",
    "question": "Was ist ein Ziel der Datenverschlüsselung im Datenmanagement? (1+)",
    "options": [
      "Sicherstellen, dass die Daten während der Speicherung und Übertragung vor unbefugtem Zugriﬀ geschützt sind.",
      "Erhöhung der Datenmenge durch Reduzierung der Dateigröße.",
      "Optimierung der Daten für die Verarbeitung durch KI-Modelle.",
      "Verbesserung der Datenqualität durch falsche Datenbereinigung."
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 81,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen beschreibt am besten den Zweck des EU KI-Gesetzes? (1+)",
    "options": [
      "Sicherstellung der Sicherheit und des Vertrauens in KI-Systeme",
      "Förderung von maschinellem Lernen in der EU",
      "Verbesserung des Datenschutzes für KI-Anwendungen",
      "Harmonisierung der KI-Vorschriften in den EU-Mitgliedstaaten"
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 82,
    "type": "Single-Choice",
    "question": "Welche Institution ist für die Überwachung der Einhaltung des EU KI-Gesetzes zuständig? (1+)",
    "options": [
      "Europäische Kommission",
      "Europäischer Datenschutzausschuss",
      "Nationale Datenschutzbehörden",
      "EU-AI-Aufsichtsstelle"
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 83,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Anforderungen müssen Anbieter von Hochrisiko-KI-Systemen unter dem EU KI-Gesetz erfüllen? (1+)",
    "options": [
      "Regelmäßige Sicherheitsprüfungen und Risikomanagement",
      "Bereitstellung einer vollständigen Risikoanalyse und Risikominimierung",
      "Durchführung von Schulungen für alle Nutzer des Systems",
      "Unabhängige Audits und Zertiﬁzierungen des Systems"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 84,
    "type": "Multiple-Choice",
    "question": "Welche KI-Systeme fallen unter die Kategorie \"Hochrisiko\" im Rahmen des EU KI-Gesetzes? (1+)",
    "options": [
      "Systeme, die in der Medizin zur Diagnose verwendet werden",
      "Systeme, die in der Strafverfolgung eingesetzt werden",
      "Systeme zur Kreditbewertung",
      "Systeme, die in der Kunstproduktion verwendet werden"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 85,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen sind erforderlich, um die Transparenz von KI-Systemen im Rahmen des EU KI-Gesetzes zu erhöhen? (1+)",
    "options": [
      "Dokumentation der Trainingsdaten und Entscheidungsprozesse",
      "Bereitstellung einer umfassenden Benutzeroberﬂäche zur Überwachung des Systems",
      "Veröﬀentlichung des Quellcodes aller verwendeten Algorithmen",
      "Oﬀenlegung der verwendeten Datenquellen und Algorithmen"
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 86,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Pﬂichten gelten für Betreiber von Hochrisiko-KI-Systemen im Einklang mit dem EU KI-Gesetz? (1+)",
    "options": [
      "Sicherstellung einer kontinuierlichen Überwachung und regelmäßiger Berichterstattung",
      "Garantie, dass alle Mitarbeiter die KI-Systeme regelmäßig verwenden",
      "Sicherstellung, dass das System regelmäßig aktualisiert wird, um neue Risiken zu minimieren",
      "Aufrechterhaltung eines öﬀentlichen Registers aller KI-Modelle"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 87,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen sind unter dem EU KI-Gesetz für den Einsatz von KI in der Strafverfolgung erforderlich? (1+)",
    "options": [
      "Einführung von transparenten Verfahren zur Beurteilung der KI-Modelle",
      "Verbot der Verwendung von KI bei der Verurteilung von Straftätern",
      "Regelmäßige unabhängige Prüfungen der eingesetzten KI-Systeme",
      "Verpﬂichtung zur anonymisierten Verarbeitung aller sensiblen Daten"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 88,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden KI-Technologien müssen unter dem EU KI-Gesetz eine CE-Kennzeichnung erhalten? (1+)",
    "options": [
      "Biometrische Systeme zur Gesichtserkennung",
      "Systeme zur automatisierten Entscheidung von Bewerbungen",
      "Systeme, die in der Verkehrssteuerung eingesetzt werden",
      "Systeme zur Echtzeit-Übersetzung von Sprache"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 89,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen zur Haftung unter dem EU KI-Gesetz ist korrekt? (1+)",
    "options": [
      "Anbieter von KI-Systemen haften nicht für Fehler, die durch Nutzer des Systems verursacht werden",
      "Der Hersteller eines KI-Systems haftet für alle durch das System verursachten Schäden",
      "Nutzer von KI-Systemen sind nur für Schäden haftbar, wenn sie gegen die Vorschriften verstoßen",
      "Haftung kann auf den Betreiber des Systems übertragen werden, wenn dieser das System verändert"
    ],
    "correct_answers": [
      "B",
      "D"
    ]
  },
  {
    "id": 90,
    "type": "Multiple-Choice",
    "question": "Was sind die Hauptziele des EU KI-Gesetzes? (1+)",
    "options": [
      "Förderung des Wettbewerbs im KI-Markt",
      "Minimierung der Risiken, die mit dem Einsatz von KI-Systemen verbunden sind",
      "Sicherstellung der Nutzung von KI in sicherheitsrelevanten Bereichen",
      "Förderung der Forschung und Entwicklung von KI-Technologien"
    ],
    "correct_answers": [
      "B",
      "C"
    ]
  },
  {
    "id": 91,
    "type": "Multiple-Choice",
    "question": "Welche Rolle spielt der \"Human-in-the-loop\"-Ansatz im EU KI-Gesetz? (1+)",
    "options": [
      "Der Ansatz ist nur bei hochriskanten KI-Anwendungen erforderlich",
      "Der Mensch muss eine Überwachungs- oder Entscheidungsrolle bei KI-gestützten Systemen übernehmen",
      "Der Ansatz gilt nur für KI-Systeme, die autonom arbeiten",
      "Der Mensch ist für die Kontrolle und Bewertung von KI-Entscheidungen verantwortlich"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 92,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen zum Thema Datenschutz und KI unter dem EU KI-Gesetz ist korrekt? (1+)",
    "options": [
      "KI-Systeme dürfen keine persönlichen Daten verwenden, es sei denn, sie wurden anonymisiert",
      "KI-Systeme müssen sicherstellen, dass alle personenbezogenen Daten nur mit ausdrücklicher Zustimmung verarbeitet werden",
      "Alle Daten, die von KI-Systemen verarbeitet werden, müssen in der EU gespeichert werden",
      "Unternehmen müssen ein Datenschutzmanagementsystem für KI-Systeme implementieren"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 93,
    "type": "Multiple-Choice",
    "question": "Was sind die wichtigsten Anforderungen für Transparenz und Nachvollziehbarkeit im EU KI- Gesetz? (1+)",
    "options": [
      "Die Dokumentation aller verwendeten Algorithmen und Daten",
      "Die regelmäßige Veröﬀentlichung der systematischen Bewertungen von KI-Systemen",
      "Die Bereitstellung von Echtzeit-Überwachungsdaten für alle Nutzer",
      "Die Sicherstellung, dass alle Entscheidungen von KI-Systemen erklärt werden können"
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 94,
    "type": "Multiple-Choice",
    "question": "Welche Sanktionsmaßnahmen sind im EU KI-Gesetz vorgesehen? (1+)",
    "options": [
      "Geldstrafen für Unternehmen, die gegen die KI-Vorschriften verstoßen",
      "Einschränkung der Marktverfügbarkeit von hochriskanten KI-Systemen",
      "Veröﬀentlichung der Namen der Unternehmen, die gegen das Gesetz verstoßen haben",
      "Verbot der Entwicklung und des Einsatzes bestimmter KI-Systeme"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 95,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden KI-Systeme müssen unter dem EU KI-Gesetz als \"kritisch\" eingestuft werden? (1+)",
    "options": [
      "KI-Systeme, die in der medizinischen Diagnose verwendet werden",
      "Systeme zur automatisierten Überwachung von Arbeitsplätzen",
      "Systeme zur Finanzmarktregulierung",
      "Systeme zur Steuerung von Verkehrsinfrastrukturen"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 96,
    "type": "Single-Choice",
    "question": "Was versteht man unter \"risikoabhängiger Regulierung\" im EU KI-Gesetz? (1+)",
    "options": [
      "Je höher das Risiko eines KI-Systems, desto strenger sind die Anforderungen",
      "Alle KI-Systeme müssen denselben regulatorischen Anforderungen entsprechen",
      "KI-Systeme, die weniger riskant sind, benötigen keine regulatorische Aufsicht",
      "Alle KI-Systeme müssen nach denselben ethischen Richtlinien entwickelt werden"
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 97,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Anforderungen gelten für KI-gestützte Entscheidungen im EU KI-Gesetz? (1+)",
    "options": [
      "KI-Systeme müssen jederzeit erklärbar sein",
      "Alle Entscheidungen, die auf KI basieren, müssen von einem Menschen überprüft werden",
      "KI-Systeme müssen in der Lage sein, ihre Entscheidungen transparent zu machen",
      "Es muss ein System zur Kontrolle von KI-Fehlern existieren"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 98,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden KI-Systeme unterliegen den höchsten Anforderungen unter dem EU KI- Gesetz? (1+)",
    "options": [
      "Systeme zur automatisierten Kreditvergabe",
      "Systeme zur Gesichtserkennung in öﬀentlichen Räumen",
      "Systeme, die in der medizinischen Forschung verwendet werden",
      "Systeme zur Überwachung von Mitarbeitern"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 99,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen werden von KI-Anbietern im Rahmen des EU KI-Gesetzes erwartet? (1+)",
    "options": [
      "Durchführung von Transparenzanalysen",
      "Erstellung eines Risikomanagementplans",
      "Oﬀenlegung der Entwicklungsprozesse für das KI-System",
      "Sicherstellung der Datenanonymisierung"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 100,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Pﬂichten müssen Betreiber von KI-Systemen erfüllen? (1+)",
    "options": [
      "Sicherstellung einer vollständigen Dokumentation der systemischen Entscheidungen",
      "Regelmäßige Audits zur Sicherstellung der Datensicherheit",
      "Bereitstellung einer Nutzeroberﬂäche zur Überprüfung der KI-Entscheidungen",
      "Implementierung einer ständigen Überwachung und Berichterstattung"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 101,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden KI-Anwendungen müssen unter dem EU KI-Gesetz als \"kritisch\" betrachtet werden? (1+)",
    "options": [
      "KI zur Überwachung von öﬀentlichen Plätzen",
      "KI zur Vorhersage von Krankheitsausbrüchen",
      "KI zur Empfehlung von Finanzinvestitionen",
      "KI zur automatisierten Bewertung von Bewerbungen"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 102,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Anforderungen gelten für KI-Systeme in sicherheitskritischen Bereichen? (1+)",
    "options": [
      "Regelmäßige Updates und Wartung zur Risikominderung",
      "Verpﬂichtung zur Oﬀenlegung aller Datenquellen",
      "Durchführung regelmäßiger unabhängiger Audits",
      "Sicherstellung der menschlichen Überwachung in Entscheidungsprozessen"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 103,
    "type": "Multiple-Choice",
    "question": "Welches Ziel verfolgt das EU KI-Gesetz im Hinblick auf Transparenz? (1+)",
    "options": [
      "Verbesserung der Verständlichkeit und Nachvollziehbarkeit von KI-Entscheidungen",
      "Förderung der Geheimhaltung von Algorithmen",
      "Sicherstellung einer vollständigen Oﬀenlegung aller verwendeten Trainingsdaten",
      "Schaﬀung eines transparenten Rahmens für die Entwicklung von KI-Systemen"
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 104,
    "type": "Multiple-Choice",
    "question": "Welche Rechte müssen Nutzer von Hochrisiko-KI-Systemen unter dem EU KI-Gesetz haben? (1+)",
    "options": [
      "Das Recht, die KI-Entscheidungen anzufechten",
      "Das Recht auf vollständige Anonymität bei der Nutzung",
      "Das Recht auf Zugang zu den Entscheidungsprozessen des Systems",
      "Das Recht, alle gespeicherten Daten zu löschen"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 105,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen sind von KI-Anbietern im Hinblick auf Risikomanagement erforderlich? (1+)",
    "options": [
      "Erstellung eines Risikomanagementplans",
      "Durchführung von regelmäßigen Risikoanalysen",
      "Implementierung von Maßnahmen zur Risikominderung",
      "Ausschluss von Risikobetrachtungen, wenn das System die Anforderungen erfüllt"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 106,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Anforderungen an KI-Systeme im Bereich der öﬀentlichen Sicherheit sind unter dem EU KI-Gesetz zu erfüllen? (1+)",
    "options": [
      "Sicherstellung einer transparenten Systemarchitektur",
      "Bereitstellung einer vollständigen Oﬀenlegung aller Algorithmen",
      "Verpﬂichtung zur Überprüfung der KI-Entscheidungen durch einen Menschen",
      "Regelmäßige Prüfungen der KI-Modelle auf mögliche Verzerrungen"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 107,
    "type": "Multiple-Choice",
    "question": "Wie müssen KI-Anbieter unter dem EU KI-Gesetz sicherstellen, dass ihre Systeme diskriminierungsfrei arbeiten? (1+)",
    "options": [
      "Durch regelmäßige Schulungen der Nutzer",
      "Durch die Implementierung von Mechanismen zur Erkennung und Minderung von Bias",
      "Durch die Oﬀenlegung der zugrunde liegenden Algorithmen",
      "Durch die Durchführung von Audits, um die Fairness zu gewährleisten"
    ],
    "correct_answers": [
      "B",
      "D"
    ]
  },
  {
    "id": 108,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Anforderungen gelten für die Dokumentation von KI-Systemen? (1+)",
    "options": [
      "Die Dokumentation muss vollständig öﬀentlich zugänglich sein",
      "Die Dokumentation muss Informationen zu Trainingsdaten und Algorithmen enthalten",
      "Es müssen regelmäßig aktualisierte Berichte über den Betrieb des Systems bereitgestellt werden",
      "Die Dokumentation muss eine vollständige Risikoanalyse und Risikominderungsstrategie umfassen"
    ],
    "correct_answers": [
      "B",
      "C",
      "D"
    ]
  },
  {
    "id": 109,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen sind notwendig, um den Datenschutz bei KI-Systemen zu gewährleisten? (1+)",
    "options": [
      "Alle Daten müssen anonymisiert werden, bevor sie verarbeitet werden",
      "Die Datenverarbeitung muss transparent und nachvollziehbar sein",
      "Es müssen Mechanismen zur Minimierung der Datensammlung implementiert werden",
      "Alle gespeicherten Daten müssen nach 5 Jahren automatisch gelöscht werden"
    ],
    "correct_answers": [
      "B",
      "C"
    ]
  },
  {
    "id": 110,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Verantwortlichkeiten haben Betreiber von Hochrisiko-KI-Systemen unter dem EU KI-Gesetz? (1+)",
    "options": [
      "Sicherstellung der kontinuierlichen Überwachung des KI-Systems",
      "Regelmäßige Aktualisierung der Algorithmen",
      "Bereitstellung einer detaillierten Benutzeroberﬂäche für die Kontrolle des Systems",
      "Gewährleistung der vollständigen Datenspeicherung in der EU"
    ],
    "correct_answers": [
      "A",
      "B"
    ]
  },
  {
    "id": 111,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aktivitäten unterliegt einer besonderen Überprüfung durch den EU-AI- Ausschuss? (1+)",
    "options": [
      "Der Einsatz von KI im militärischen Bereich",
      "Die Entwicklung neuer KI-Algorithmen für die Geschäftsanalyse",
      "Der Einsatz von KI zur Strafverfolgung",
      "Die Nutzung von KI zur Automatisierung von Verwaltungsaufgaben"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 112,
    "type": "Multiple-Choice",
    "question": "Was wird im EU KI-Gesetz unter dem Begriﬀ „Hochrisiko-KI-Systeme“ verstanden? (1+)",
    "options": [
      "KI-Systeme, die in sicherheitskritischen Bereichen eingesetzt werden",
      "KI-Systeme, die in der medizinischen Forschung verwendet werden",
      "KI-Systeme, die zum Zweck der Marktregulierung eingesetzt werden",
      "KI-Systeme, die zur Vorhersage von zukünftigen ﬁnanziellen Trends verwendet werden"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 113,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen gelten als nicht zulässig unter dem EU KI-Gesetz? (1+)",
    "options": [
      "Der Einsatz von KI zur Erkennung von politischer Gesinnung",
      "Die Nutzung von KI für die Steuerung von öﬀentlichen Verkehrsmitteln",
      "Die Anwendung von KI zur Überwachung von öﬀentlichen Versammlungen",
      "Der Einsatz von KI für die Risikoanalyse in der Unternehmensﬁnanzierung"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 114,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Verantwortlichkeiten hat der Anbieter eines Hochrisiko-KI-Systems? (1+)",
    "options": [
      "Durchführung von Audits zur Sicherstellung der Qualität des KI-Systems",
      "Gewährleistung der menschlichen Überwachung von KI-Entscheidungen",
      "Sicherstellung der kontinuierlichen Datenverarbeitung",
      "Bereitstellung eines klaren Notfallplans für Systemfehler"
    ],
    "correct_answers": [
      "A",
      "B"
    ]
  },
  {
    "id": 115,
    "type": "Multiple-Choice",
    "question": "Welche Anforderungen werden für die CE-Kennzeichnung von KI-Systemen im Rahmen des EU KI-Gesetzes gestellt? (1+)",
    "options": [
      "Die KI-Systeme müssen alle relevanten rechtlichen Anforderungen erfüllen",
      "Die KI-Systeme müssen transparent und nachvollziehbar sein",
      "Die KI-Systeme müssen einen vollständigen Audit-Trail ermöglichen",
      "Die KI-Systeme müssen nachweislich keine negativen Auswirkungen auf die Gesellschaft haben"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 116,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Bedingungen müssen erfüllt sein, damit ein KI-System als „niedriges Risiko“ im EU KI-Gesetz eingestuft wird? (1+)",
    "options": [
      "Es darf keine kritischen Entscheidungen treﬀen",
      "Es muss vollständig durch den Menschen überwacht werden",
      "Es darf keine personenbezogenen Daten sammeln",
      "Es muss nachweislich keine negativen Auswirkungen auf die Gesellschaft haben"
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 117,
    "type": "Multiple-Choice",
    "question": "Wie wird der Begriﬀ „Bias“ im EU KI-Gesetz behandelt? (1+)",
    "options": [
      "Alle KI-Systeme müssen auf Bias geprüft und diese gegebenenfalls korrigiert werden",
      "Bias in KI-Systemen ist erlaubt, solange keine schweren Konsequenzen auftreten",
      "Bias muss durch transparente Datenquellen und Erklärbarkeit des Systems minimiert werden",
      "Bias muss nur dann überprüft werden, wenn das System in der medizinischen Forschung eingesetzt wird"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 118,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Maßnahmen zur Risikominderung sind für KI-Anbieter erforderlich? (1+)",
    "options": [
      "Die Implementierung von Datenschutzbestimmungen",
      "Die Einführung einer kontinuierlichen Schulung für Nutzer des Systems",
      "Die regelmäßige Prüfung auf potenzielle Diskriminierungseﬀekte",
      "Die Sicherstellung, dass alle KI-Modelle auf Bias untersucht werden"
    ],
    "correct_answers": [
      "A",
      "C",
      "D"
    ]
  },
  {
    "id": 119,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen ist korrekt im Hinblick auf KI-Systeme und Datensicherheit unter dem EU KI-Gesetz? (1+)",
    "options": [
      "Alle Daten, die durch KI-Systeme verarbeitet werden, müssen verschlüsselt werden",
      "KI-Systeme müssen regelmäßig auf Datenlecks überprüft werden",
      "Die Datensicherheit muss jederzeit gewährleistet sein",
      "Datensicherheitsprüfungen sind nur dann erforderlich, wenn das System personenbezogene Daten verarbeitet"
    ],
    "correct_answers": [
      "A",
      "B",
      "C"
    ]
  },
  {
    "id": 120,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Optionen ist eine der wichtigsten Anforderungen für den KI- Compliance-Prozess unter dem EU KI-Gesetz? (1+)",
    "options": [
      "Die Erstellung eines umfassenden Berichts über den gesamten KI-Lebenszyklus",
      "Die kontinuierliche Schulung von Mitarbeitenden über die neuesten KI-Gesetze",
      "Die Integration von KI-Modellen in die Unternehmenssoftware",
      "Die Sicherstellung der vollständigen Automatisierung des Risikomanagementprozesses"
    ],
    "correct_answers": [
      "A",
      "B"
    ]
  },
  {
    "id": 121,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Methoden ist eine Form des überwachten Lernens? (1+)",
    "options": [
      "Lineare Regression",
      "K-Means Clustering",
      "Entscheidungsbaum",
      "Reinforcement Learning"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 122,
    "type": "Single-Choice",
    "question": "Welche der folgenden Aussagen beschreibt am besten, was unter \"Deep Learning\" zu verstehen ist? (1+)",
    "options": [
      "Deep Learning ist eine Form des maschinellen Lernens, die auf sehr großen Datenmengen und tiefen neuronalen Netzwerken basiert",
      "Deep Learning nutzt einfache mathematische Modelle zur Entscheidungsﬁndung",
      "Deep Learning ist ausschließlich für die Verarbeitung von unstrukturierten Daten wie Text und Bildern geeignet",
      "Deep Learning funktioniert am besten mit kleinen, speziﬁschen Datensätzen"
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 123,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Technologien sind typische Anwendungen von maschinellem Lernen? (1+)",
    "options": [
      "Bilderkennung in der Medizin",
      "Automatisierte Textübersetzung",
      "Sicherheitszertiﬁkate in der Webentwicklung",
      "Vorhersage von Kundennachfragen in der Logistik"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 124,
    "type": "Single-Choice",
    "question": "Was ist das Ziel von \"Überwachtem Lernen\" im Bereich des maschinellen Lernens? (1+)",
    "options": [
      "Das Modell wird auf Basis von gekennzeichneten Daten trainiert, um Vorhersagen zu treﬀen",
      "Das Modell lernt aus unmarkierten Daten, um Muster zu erkennen",
      "Das Modell wird so angepasst, dass es keine Daten verliert",
      "Das Modell erlernt, durch Feedback die besten Entscheidungen zu treﬀen"
    ],
    "correct_answers": [
      "A"
    ]
  },
  {
    "id": 125,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen beschreibt den Unterschied zwischen überwachten und unüberwachten Lernmethoden? (1+)",
    "options": [
      "Beim überwachten Lernen wird das Modell mit gelabelten Daten trainiert, beim unüberwachten Lernen ohne gelabelte Daten",
      "Unüberwachtes Lernen wird nur verwendet, wenn Daten keine Struktur haben",
      "Überwachtes Lernen benötigt keine menschliche Aufsicht, während unüberwachtes Lernen immer menschliche Eingriﬀe erfordert",
      "Beim überwachten Lernen liegt eine klare Zielvariable vor, die das Modell lernen muss"
    ],
    "correct_answers": [
      "A",
      "D"
    ]
  },
  {
    "id": 126,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Datenarten eignen sich am besten für maschinelles Lernen? (1+)",
    "options": [
      "Unstrukturierte Daten wie Bilder und Text",
      "Komplexe strukturierte Daten, die aus Tabellen bestehen",
      "Daten, die keine Muster aufweisen",
      "Zeitstempel-basierte Daten wie Logdateien"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 127,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Aussagen über neuronale Netzwerke sind korrekt? (1+)",
    "options": [
      "Neuronale Netzwerke sind besonders eﬀektiv bei der Erkennung von Mustern in großen Datenmengen",
      "Neuronale Netzwerke erfordern keine Daten für das Training",
      "Neuronale Netzwerke bestehen aus Schichten von Neuronen, die miteinander verbunden sind",
      "Neuronale Netzwerke sind nur für die Bildverarbeitung geeignet"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 128,
    "type": "Multiple-Choice",
    "question": "Was sind typische Herausforderungen beim Einsatz von maschinellem Lernen in der Praxis? (1+)",
    "options": [
      "Daten sind oft unvollständig oder von schlechter Qualität",
      "Modelle erfordern eine große Menge an markierten Trainingsdaten",
      "Maschinelles Lernen ist immer schneller als traditionelle Algorithmen",
      "Es ist schwierig, Modelle in einer realen Umgebung umzusetzen"
    ],
    "correct_answers": [
      "A",
      "B",
      "D"
    ]
  },
  {
    "id": 129,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Technologien sind Teil von Machine Learning? (1+)",
    "options": [
      "Support Vector Machines (SVM)",
      "Künstliche Intelligenz (KI)",
      "Entscheidungsbäume",
      "Blockchain-Technologie"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  },
  {
    "id": 130,
    "type": "Multiple-Choice",
    "question": "Welche der folgenden Anwendungsfälle gehören zu den typischen Einsatzbereichen von Reinforcement Learning? (1+)",
    "options": [
      "Spiele wie Schach und Go",
      "Bildklassiﬁkation",
      "Robotik und autonome Fahrzeuge",
      "Textklassiﬁkation"
    ],
    "correct_answers": [
      "A",
      "C"
    ]
  }
];
    }
    
    getRandomCarrotComment(isCorrect) {
        const correctComments = [
            "Toll gemacht! Du wirst immer besser! 🥕✨",
            "Fantastisch! Du hast den Dreh raus! 🌟",
            "Wunderbar! Dein Wissen wächst wie eine Karotte! 🥕📚",
            "Richtig! Du bist auf dem besten Weg zum KI-Experten! 🎯",
            "Perfekt! Weiter so! 🎉",
            "Klasse! Du verstehst das Thema immer besser! 💡",
            "Ausgezeichnet! Dein KI-Wissen blüht auf! 🌸"
        ];
        
        const incorrectComments = [
            "Hmm, das war nicht ganz richtig. Aber keine Sorge, wir lernen alle dazu! 🤗",
            "Nicht ganz richtig, aber jeder Fehler ist ein Schritt zum Erfolg! 💪",
            "Oops! Aber keine Sorge, auch Karotten brauchen manchmal mehrere Versuche zum Wachsen! 🥕",
            "Fast richtig! Du bist auf dem richtigen Weg! 🛤️",
            "Nicht schlimm! Aus Fehlern lernt man am besten! 📖",
            "Knapp daneben! Beim nächsten Mal klappt es bestimmt! 🎯",
            "Ups! Aber hey, auch ich als weise Karotte habe mal klein angefangen! 🌱"
        ];
        
        const comments = isCorrect ? correctComments : incorrectComments;
        return comments[Math.floor(Math.random() * comments.length)];
    }
    
    shuffleQuestions() {
        // Fisher-Yates Shuffle Algorithmus für zufällige Reihenfolge
        for (let i = this.questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.questions[i], this.questions[j]] = [this.questions[j], this.questions[i]];
        }
    }
    
    async startGame() {
        console.log('🥕 Starte Spiel...'); // Debug
        
        // Loading-Indikator anzeigen
        this.startGameBtn.style.display = 'none';
        this.loadingIndicator.style.display = 'block';
        
        // Erst Fragen laden, dann Spiel starten
        const questionsLoaded = await this.loadQuestions();
        
        // Loading-Indikator verstecken
        this.loadingIndicator.style.display = 'none';
        this.startGameBtn.style.display = 'inline-block';
        
        if (!questionsLoaded || this.questions.length === 0) {
            console.error('🥕 Keine Fragen geladen - Spiel kann nicht starten');
            this.updateCarrotComment('Ups! Keine Fragen gefunden. Bitte lade die Seite neu! 🤔');
            return;
        }
        
        this.startScreen.style.display = 'none';
        this.gameStarted = true;
        this.gameEnded = false;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.golfPosition = 0;
        this.selectedAnswers = [];
        
        // Fragen zufällig mischen
        this.shuffleQuestions();
        console.log('🥕 Fragen gemischt, erste Frage:', this.questions[0]?.question?.substring(0, 50) + '...'); // Debug
        
        this.updateDisplay();
        this.showQuestion();
        this.updateCarrotComment("Los geht's! Lass uns zusammen diese Fragen meistern! 🚀");
    }
    
    async restartGame() {
        this.endScreen.style.display = 'none';
        this.powerUps.fiftyFifty = 3;
        this.powerUps.skip = 1;
        this.updatePowerUpDisplay();
        await this.startGame();
    }
    
    showQuestion() {
        if (this.currentQuestionIndex >= this.questions.length) {
            this.endGame();
            return;
        }
        
        const question = this.questions[this.currentQuestionIndex];
        this.questionText.textContent = question.question;
        
        this.answersSection.innerHTML = '';
        this.selectedAnswers = [];
        
        question.options.forEach((option, index) => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-option';
            answerDiv.textContent = option;
            answerDiv.dataset.index = index;
            answerDiv.dataset.letter = String.fromCharCode(65 + index); // A, B, C, D
            
            answerDiv.addEventListener('click', () => this.selectAnswer(answerDiv));
            this.answersSection.appendChild(answerDiv);
        });
        
        this.resetQuizState();
        this.updateDisplay();
    }
    
    selectAnswer(answerElement) {
        if (answerElement.classList.contains('disabled')) return;
        
        const question = this.questions[this.currentQuestionIndex];
        const isMultipleChoice = question.type === 'Multiple-Choice';
        
        if (!isMultipleChoice) {
            // Single choice - deselect all others
            document.querySelectorAll('.answer-option').forEach(el => {
                el.classList.remove('selected');
            });
            this.selectedAnswers = [];
        }
        
        if (answerElement.classList.contains('selected')) {
            answerElement.classList.remove('selected');
            this.selectedAnswers = this.selectedAnswers.filter(a => a !== answerElement.dataset.letter);
        } else {
            answerElement.classList.add('selected');
            this.selectedAnswers.push(answerElement.dataset.letter);
        }
        
        this.confirmBtn.disabled = this.selectedAnswers.length === 0;
    }
    
    confirmAnswer() {
        const question = this.questions[this.currentQuestionIndex];
        const correct = this.checkAnswer();
        
        // Show correct/wrong answers
        document.querySelectorAll('.answer-option').forEach(answerEl => {
            const letter = answerEl.dataset.letter;
            answerEl.classList.add('disabled');
            
            if (question.correct_answers.includes(letter)) {
                answerEl.classList.add('correct');
            } else if (this.selectedAnswers.includes(letter)) {
                answerEl.classList.add('wrong');
            }
        });
        
        // Update score and show feedback
        if (correct) {
            // Calculate base points
            let points = 100;
            
            // Apply lightning effect (double points)
            if (this.activeEffects.lightning > 0) {
                points *= 2;
                this.activeEffects.lightning--;
            }
            
            // Apply streak bonus
            this.streak++;
            if (this.streak >= 3) {
                points += Math.floor(points * (this.streak - 2) * 0.1); // 10% bonus per streak beyond 3
            }
            
            this.score += points;
            this.xp += Math.floor(points / 10); // Gain XP
            
            this.moveGolfBall();
            this.showFeedback(true, question.explanation || 'Richtig beantwortet!');
            this.updateCarrotComment(question.carrot_comment || this.getRandomCarrotComment(true));
        } else {
            // Check for second chance
            if (this.activeEffects.secondChanceUsed) {
                this.activeEffects.secondChanceUsed = false;
                this.showFeedback(false, 'Falsch! Aber du hast eine zweite Chance! 🔄');
                this.updateCarrotComment('🔄 Second Chance! Versuche es nochmal!');
                
                // Reset question state for second chance
                document.querySelectorAll('.answer-option').forEach(answerEl => {
                    answerEl.classList.remove('disabled', 'correct', 'wrong');
                });
                this.selectedAnswers = [];
                this.confirmBtn.disabled = true;
                this.confirmBtn.style.display = 'inline-block';
                this.nextBtn.style.display = 'none';
                this.feedbackSection.style.display = 'none';
                return; // Exit early for second chance
            }
            
            this.streak = 0; // Reset streak on wrong answer
            this.showFeedback(false, question.explanation || 'Die korrekte Antwort ist: ' + question.correct_answers.join(', '));
            this.updateCarrotComment(question.carrot_comment || this.getRandomCarrotComment(false));
        }
        
        this.confirmBtn.style.display = 'none';
        this.nextBtn.style.display = 'inline-block';
        this.updateDisplay();
    }
    
    checkAnswer() {
        const question = this.questions[this.currentQuestionIndex];
        const correctAnswers = [...question.correct_answers].sort();
        const selectedAnswers = [...this.selectedAnswers].sort();
        
        return correctAnswers.length === selectedAnswers.length && 
               correctAnswers.every(answer => selectedAnswers.includes(answer));
    }
    
    showFeedback(correct, explanationText) {
        this.feedbackSection.style.display = 'block';
        this.feedbackSection.className = `feedback-section ${correct ? 'correct' : 'wrong'}`;
        
        if (correct) {
            this.feedbackIcon.textContent = '✅';
            this.feedbackText.textContent = 'Richtig! Gut gemacht!';
        } else {
            this.feedbackIcon.textContent = '❌';
            this.feedbackText.textContent = 'Das war nicht richtig.';
        }
        
        this.explanation.textContent = explanationText;
    }
    
    nextQuestion() {
        this.currentQuestionIndex++;
        this.showQuestion();
    }
    
    moveGolfBall() {
        if (this.golfPosition < 20) {
            // Remove active class from current position
            this.golfPositions[this.golfPosition].classList.remove('active');
            
            // Move to next position
            this.golfPosition++;
            
            // Add active class to new position and move ball
            this.golfPositions[this.golfPosition].classList.add('active');
            
            // Animate ball movement
            this.golfBall.style.animation = 'none';
            setTimeout(() => {
                this.golfBall.style.animation = 'bounce 0.6s ease-in-out';
            }, 10);
            
            // Move pony - adjust for new track length
            const ponyLeft = 10 + (this.golfPosition * 4); // Smaller steps for longer track
            this.pony.style.left = `${Math.min(ponyLeft, 90)}%`;
            
            // Special message for reaching the hole (now position 20)
            if (this.golfPosition === 20) {
                setTimeout(() => {
                    this.updateCarrotComment("🎉 Fantastisch! Du hast das Loch erreicht! Bonuspunkte für dich! 🕳️⭐");
                    this.score += 500; // Bigger bonus for reaching the end
                    this.updateDisplay();
                }, 1000);
            } else if (this.golfPosition % 5 === 0) {
                // Give encouragement every 5 steps
                setTimeout(() => {
                    this.updateCarrotComment(`🏌️ Großartig! Du bist schon ${this.golfPosition} Schritte weit! Weiter so! 🥕`);
                }, 1000);
            }
        }
    }
    
    resetQuizState() {
        this.confirmBtn.style.display = 'inline-block';
        this.nextBtn.style.display = 'none';
        this.confirmBtn.disabled = true;
        this.feedbackSection.style.display = 'none';
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.currentQuestionElement.textContent = this.currentQuestionIndex + 1;
        this.updatePowerUpDisplay();
    }
    
    updatePowerUpDisplay() {
        this.fiftyFiftyCount.textContent = this.powerUps.fiftyFifty;
        this.skipCount.textContent = this.powerUps.skip;
        this.hintCount.textContent = this.powerUps.hint;
        this.lightningCount.textContent = this.powerUps.lightning;
        this.smartGuessCount.textContent = this.powerUps.smartGuess;
        this.secondChanceCount.textContent = this.powerUps.secondChance;
        this.luckyStarCount.textContent = this.powerUps.luckyStar;
        
        this.fiftyFiftyBtn.disabled = this.powerUps.fiftyFifty <= 0;
        this.skipBtn.disabled = this.powerUps.skip <= 0;
        this.hintBtn.disabled = this.powerUps.hint <= 0;
        this.lightningBtn.disabled = this.powerUps.lightning <= 0;
        this.smartGuessBtn.disabled = this.powerUps.smartGuess <= 0;
        this.secondChanceBtn.disabled = this.powerUps.secondChance <= 0;
        this.luckyStarBtn.disabled = this.powerUps.luckyStar <= 0;
        
        // Update streak and XP display
        this.streakElement.textContent = this.streak;
        this.xpElement.textContent = this.xp;
    }
    
    updateCarrotComment(text) {
        this.carrotText.textContent = text;
    }
    
    // Power-Up Functions
    useFiftyFifty() {
        if (this.powerUps.fiftyFifty <= 0) return;
        
        const question = this.questions[this.currentQuestionIndex];
        const answerOptions = document.querySelectorAll('.answer-option');
        const wrongAnswers = [];
        
        answerOptions.forEach(answerEl => {
            const letter = answerEl.dataset.letter;
            if (!question.correct_answers.includes(letter)) {
                wrongAnswers.push(answerEl);
            }
        });
        
        // Eliminate 2 wrong answers randomly
        const toEliminate = wrongAnswers.sort(() => 0.5 - Math.random()).slice(0, 2);
        toEliminate.forEach(answerEl => {
            answerEl.classList.add('eliminated', 'disabled');
        });
        
        this.powerUps.fiftyFifty--;
        this.updatePowerUpDisplay();
        this.updateCarrotComment("🎯 Zack! Zwei falsche Antworten eliminiert! Das macht es einfacher! 💪");
    }
    
    skipQuestion() {
        if (this.powerUps.skip <= 0) return;
        
        this.powerUps.skip--;
        this.updatePowerUpDisplay();
        this.updateCarrotComment("⏭️ Okay, diese Frage lassen wir mal aus! Weiter geht's! 🏃‍♂️");
        
        this.nextQuestion();
    }
    
    useHint() {
        if (this.powerUps.hint <= 0) return;
        
        const question = this.questions[this.currentQuestionIndex];
        if (question.hint) {
            this.powerUps.hint--;
            this.updatePowerUpDisplay();
            this.updateCarrotComment(`🔍 Hier ist ein Hinweis: ${question.hint}`);
        }
    }
    
    useLightning() {
        if (this.powerUps.lightning <= 0) return;
        
        this.powerUps.lightning--;
        this.activeEffects.lightning = 3; // Double points for next 3 questions
        this.updatePowerUpDisplay();
        this.updateCarrotComment("⚡ Lightning aktiviert! Die nächsten 3 Fragen bringen doppelte Punkte! ⚡");
    }
    
    useSmartGuess() {
        if (this.powerUps.smartGuess <= 0) return;
        
        const question = this.questions[this.currentQuestionIndex];
        const answerOptions = document.querySelectorAll('.answer-option');
        
        // Highlight the most likely correct answer
        answerOptions.forEach(answerEl => {
            const letter = answerEl.dataset.letter;
            if (question.correct_answers.includes(letter)) {
                answerEl.style.background = 'linear-gradient(145deg, #FFE082 0%, #FFD54F 100%)';
                answerEl.style.borderColor = '#FFA000';
            }
        });
        
        this.powerUps.smartGuess--;
        this.updatePowerUpDisplay();
        this.updateCarrotComment("🧠 Smart Guess aktiviert! Die wahrscheinlichste Antwort ist hervorgehoben! 💡");
    }
    
    useSecondChance() {
        if (this.powerUps.secondChance <= 0) return;
        
        this.activeEffects.secondChanceUsed = true;
        this.powerUps.secondChance--;
        this.updatePowerUpDisplay();
        this.updateCarrotComment("🔄 Second Chance aktiviert! Du bekommst eine zweite Chance bei einer falschen Antwort! 🎯");
    }
    
    useLuckyStar() {
        if (this.powerUps.luckyStar <= 0) return;
        
        const bonusPoints = Math.floor(Math.random() * 50) + 25; // 25-74 bonus points
        this.score += bonusPoints;
        this.updateDisplay();
        
        this.powerUps.luckyStar--;
        this.updatePowerUpDisplay();
        this.updateCarrotComment(`🌟 Lucky Star! Du bekommst ${bonusPoints} Bonuspunkte! ✨`);
    }
    
    // Shop Functions
    openShop() {
        this.shopModal.style.display = 'flex';
        this.updateShopButtons();
    }
    
    closeShop() {
        this.shopModal.style.display = 'none';
    }
    
    updateShopButtons() {
        this.buyButtons.forEach(btn => {
            const item = btn.dataset.item;
            let cost = 0;
            
            if (item === 'fifty-fifty') cost = 100;
            else if (item === 'skip') cost = 200;
            
            btn.disabled = this.score < cost;
        });
    }
    
    buyItem(item) {
        let cost = 0;
        let purchased = false;
        
        switch(item) {
            case 'fifty-fifty':
                cost = 100;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.fiftyFifty++;
                    this.updateCarrotComment("🎯 Ein neues 50:50 Power-Up gekauft! Gut investiert! 💰");
                    purchased = true;
                }
                break;
            case 'skip':
                cost = 200;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.skip++;
                    this.updateCarrotComment("⏭️ Ein Skip-Power-Up gekauft! Manchmal ist Flucht die beste Strategie! 🏃‍♂️");
                    purchased = true;
                }
                break;
            case 'hint':
                cost = 150;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.hint++;
                    this.updateCarrotComment("🔍 Ein Hint-Power-Up gekauft! Wissen ist Macht! 🧠");
                    purchased = true;
                }
                break;
            case 'lightning':
                cost = 300;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.lightning++;
                    this.updateCarrotComment("⚡ Ein Lightning-Power-Up gekauft! Bereit für doppelte Power! ⚡");
                    purchased = true;
                }
                break;
            case 'smart-guess':
                cost = 250;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.smartGuess++;
                    this.updateCarrotComment("🧠 Ein Smart Guess gekauft! Der Computer hilft beim Raten! 💻");
                    purchased = true;
                }
                break;
            case 'second-chance':
                cost = 400;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.secondChance++;
                    this.updateCarrotComment("🔄 Eine Second Chance gekauft! Jeder verdient eine zweite Chance! 🎯");
                    purchased = true;
                }
                break;
            case 'lucky-star':
                cost = 180;
                if (this.score >= cost) {
                    this.score -= cost;
                    this.powerUps.luckyStar++;
                    this.updateCarrotComment("🌟 Ein Lucky Star gekauft! Das Glück ist auf deiner Seite! ✨");
                    purchased = true;
                }
                break;
        }
        
        if (!purchased && this.score < cost) {
            this.updateCarrotComment(`💰 Du brauchst ${cost} Punkte für dieses Power-Up! Sammle mehr Punkte! 🎯`);
        }
        
        this.updateDisplay();
        this.updateShopButtons();
    }
    
    endGame() {
        this.gameEnded = true;
        this.finalScoreElement.textContent = this.score;
        
        // Performance message based on score
        let message = '';
        if (this.score >= 800) {
            message = '🏆 Außergewöhnlich! Du bist ein wahrer KI-Experte!';
        } else if (this.score >= 600) {
            message = '🌟 Sehr gut! Du kennst dich wirklich aus!';
        } else if (this.score >= 400) {
            message = '👍 Gut gemacht! Noch etwas Übung und du bist perfekt!';
        } else if (this.score >= 200) {
            message = '🌱 Ein guter Anfang! Weitermachen lohnt sich!';
        } else {
            message = '💪 Übung macht den Meister! Versuch es nochmal!';
        }
        
        this.performanceMessage.textContent = message;
        this.endScreen.style.display = 'flex';
        
        // Final carrot comment
        setTimeout(() => {
            this.updateCarrotComment(`Spiel beendet! Du hast ${this.score} Punkte erreicht! 🎉 ${message}`);
        }, 1000);
    }
}

// ===== AUDIO EFFECTS (optional, for future enhancement) =====
class AudioManager {
    constructor() {
        this.sounds = {
            correct: null,
            wrong: null,
            golf: null
        };
        // Audio files can be added later in the assets/sounds folder
    }
    
    playSound(type) {
        // Implementation for playing sounds
        // For now, we'll use console.log as placeholder
        console.log(`Playing sound: ${type}`);
    }
}

// ===== UTILITY FUNCTIONS =====
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function animateElement(element, animationClass) {
    element.classList.remove(animationClass);
    setTimeout(() => {
        element.classList.add(animationClass);
    }, 10);
}

// ===== INITIALIZE GAME =====
document.addEventListener('DOMContentLoaded', () => {
    const game = new QuizGame();
    window.quizGame = game; // Make accessible for debugging
    
    // Add some fun easter eggs
    console.log('🥕 Willkommen zum Karotten-Quiz! Entwickelt mit Liebe zum Detail! 🐴');
    console.log('💡 Tipp: Öffne die Entwicklertools für versteckte Nachrichten!');
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (game.gameStarted && !game.gameEnded) {
            // Space bar to confirm answer or go to next question
            if (e.code === 'Space') {
                e.preventDefault();
                if (game.confirmBtn.style.display !== 'none' && !game.confirmBtn.disabled) {
                    game.confirmAnswer();
                } else if (game.nextBtn.style.display !== 'none') {
                    game.nextQuestion();
                }
            }
            
            // Number keys 1-4 to select answers
            if (e.code >= 'Digit1' && e.code <= 'Digit4') {
                const index = parseInt(e.code.slice(-1)) - 1;
                const answerOption = document.querySelectorAll('.answer-option')[index];
                if (answerOption && !answerOption.classList.contains('disabled')) {
                    game.selectAnswer(answerOption);
                }
            }
        }
    });
    
    // Add some visual polish
    document.body.addEventListener('click', (e) => {
        // Create a small sparkle effect on clicks
        if (Math.random() > 0.7) { // 30% chance for sparkles
            createSparkle(e.clientX, e.clientY);
        }
    });
});

// ===== VISUAL EFFECTS =====
function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.innerHTML = '✨';
    sparkle.style.position = 'fixed';
    sparkle.style.left = x + 'px';
    sparkle.style.top = y + 'px';
    sparkle.style.pointerEvents = 'none';
    sparkle.style.zIndex = '9999';
    sparkle.style.fontSize = '20px';
    sparkle.style.animation = 'sparkleAnimation 1s ease-out forwards';
    
    document.body.appendChild(sparkle);
    
    setTimeout(() => {
        document.body.removeChild(sparkle);
    }, 1000);
}

// Add sparkle animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes sparkleAnimation {
        0% {
            opacity: 1;
            transform: scale(0) rotate(0deg);
        }
        50% {
            opacity: 1;
            transform: scale(1) rotate(180deg);
        }
        100% {
            opacity: 0;
            transform: scale(0.5) rotate(360deg) translateY(-50px);
        }
    }
`;
document.head.appendChild(style);