/**
 * ImpactMeter - Workshop Evaluatie Webapp
 * JavaScript Logic
 */

// ============================================
// Configuration
// ============================================

// Power Automate HTTP Trigger URL - VERVANG DIT MET JE EIGEN URL
const POWER_AUTOMATE_URL = 'https://defaultc686055d8eed420095cc0e4046d89b.40.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/4336d8d10dfb46c5a2f1074a0fb6e685/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=F56kGNcMOb8iwYcETvJkvyW9ZkfS28FQZiOcRO3eLOw';

// Screen order
const SCREENS = [
    'screen-welcome',
    'screen-q1',
    'screen-q2',
    'screen-q3',
    'screen-q4',
    'screen-q5',
    'screen-thanks'
];

// ============================================
// State Management
// ============================================

let currentScreenIndex = 0;
let answers = {
    activity_code: '',
    secret: '',
    q1_experience: '',
    q2_growth: [],
    q3_confidence: '',
    q4_transfer: [],
    q5_quote: '',
    submitted_at: ''
};

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Get activity code from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const activityCode = urlParams.get('code') || urlParams.get('activity_code') || '';
    const secret = urlParams.get('secret') || '';
    answers.activity_code = activityCode;
    answers.secret = secret;

    // Initialize progress bar
    updateProgressBar();

    // Log initialization
    console.log('ImpactMeter initialized');
    if (activityCode) {
        console.log('Activity code:', activityCode);
    }
});

// ============================================
// Navigation Functions
// ============================================

function nextScreen() {
    if (currentScreenIndex < SCREENS.length - 1) {
        // Hide current screen
        document.getElementById(SCREENS[currentScreenIndex]).classList.remove('active');

        // Show next screen
        currentScreenIndex++;
        document.getElementById(SCREENS[currentScreenIndex]).classList.add('active');

        // Update progress bar
        updateProgressBar();

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Trigger confetti on thank you screen
        if (SCREENS[currentScreenIndex] === 'screen-thanks') {
            createConfetti();
        }
    }
}

function prevScreen() {
    if (currentScreenIndex > 0) {
        // Hide current screen
        document.getElementById(SCREENS[currentScreenIndex]).classList.remove('active');

        // Show previous screen
        currentScreenIndex--;
        document.getElementById(SCREENS[currentScreenIndex]).classList.add('active');

        // Update progress bar
        updateProgressBar();

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function goToScreen(screenId) {
    const newIndex = SCREENS.indexOf(screenId);
    if (newIndex !== -1) {
        document.getElementById(SCREENS[currentScreenIndex]).classList.remove('active');
        currentScreenIndex = newIndex;
        document.getElementById(SCREENS[currentScreenIndex]).classList.add('active');
        updateProgressBar();
    }
}

function updateProgressBar() {
    const progressBar = document.getElementById('progressBar');
    const progressContainer = document.getElementById('progressContainer');

    // Calculate progress (welcome = 0%, thanks = 100%)
    const progress = (currentScreenIndex / (SCREENS.length - 1)) * 100;
    progressBar.style.width = `${progress}%`;

    // Hide progress bar on welcome and thanks screens
    if (currentScreenIndex === 0 || currentScreenIndex === SCREENS.length - 1) {
        progressContainer.style.opacity = '0';
    } else {
        progressContainer.style.opacity = '1';
    }
}

// ============================================
// Answer Selection Functions
// ============================================

function selectOption(button, questionId, isMultiple, maxSelections = null) {
    const container = document.getElementById(`${questionId}-options`);
    const allButtons = container.querySelectorAll('.option-btn');
    const nextButton = document.getElementById(`${questionId}-next`);

    if (isMultiple) {
        // Multi-select logic
        const selectedButtons = container.querySelectorAll('.option-btn.selected');

        if (button.classList.contains('selected')) {
            // Deselect
            button.classList.remove('selected');
        } else {
            // Check max selections
            if (maxSelections && selectedButtons.length >= maxSelections) {
                // Shake animation for feedback
                button.style.animation = 'shake 0.3s ease';
                setTimeout(() => button.style.animation = '', 300);
                return;
            }
            // Select
            button.classList.add('selected');
        }

        // Update answers array
        const selectedValues = Array.from(container.querySelectorAll('.option-btn.selected'))
            .map(btn => btn.dataset.value);

        if (questionId === 'q2') {
            answers.q2_growth = selectedValues;
        } else if (questionId === 'q4') {
            answers.q4_transfer = selectedValues;
        }

        // Enable next button if at least one selected
        if (nextButton) {
            nextButton.disabled = selectedValues.length === 0;
        }

    } else {
        // Single select logic
        allButtons.forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');

        // Update answer
        const value = button.dataset.value;
        if (questionId === 'q1') {
            answers.q1_experience = value;
        } else if (questionId === 'q3') {
            answers.q3_confidence = value;
        }

        // Enable next button
        if (nextButton) {
            nextButton.disabled = false;
        }
    }
}

// ============================================
// Text Input Functions
// ============================================

function updateCharCount() {
    const input = document.getElementById('q5-input');
    const charCount = document.getElementById('charCount');
    charCount.textContent = input.value.length;

    // Store answer
    answers.q5_quote = input.value.trim();
}

// ============================================
// Submit Functions
// ============================================

async function submitAnswers() {
    // Get the open question answer
    answers.q5_quote = document.getElementById('q5-input').value.trim();

    // Add timestamp
    answers.submitted_at = new Date().toISOString();

    // Format multi-select answers as semicolon-separated strings (for SharePoint Lists)
    const formattedAnswers = {
        activity_code: answers.activity_code || 'ONBEKEND',
        secret: answers.secret,
        q1_experience: answers.q1_experience,
        q2_growth: answers.q2_growth.join(';'),
        q3_confidence: answers.q3_confidence,
        q4_transfer: answers.q4_transfer.join(';'),
        q5_quote: answers.q5_quote,
        submitted_at: answers.submitted_at
    };

    console.log('Submitting answers:', formattedAnswers);

    // Show loading overlay
    document.getElementById('loadingOverlay').classList.add('active');

    try {
        // Check if Power Automate URL is configured
        if (POWER_AUTOMATE_URL === 'YOUR_POWER_AUTOMATE_URL_HERE') {
            console.warn('Power Automate URL not configured. Simulating submission...');

            // Simulate network delay for demo
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Store locally as fallback
            saveToLocalStorage(formattedAnswers);

        } else {
            // Send to Power Automate
            const response = await fetch(POWER_AUTOMATE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formattedAnswers)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            console.log('Successfully submitted to Power Automate');
        }

        // Hide loading overlay
        document.getElementById('loadingOverlay').classList.remove('active');

        // Go to thank you screen
        nextScreen();

    } catch (error) {
        console.error('Error submitting answers:', error);

        // Save locally as fallback
        saveToLocalStorage(formattedAnswers);

        // Hide loading overlay
        document.getElementById('loadingOverlay').classList.remove('active');

        // Still show thank you screen (graceful degradation)
        nextScreen();
    }
}

function saveToLocalStorage(data) {
    try {
        const existingData = JSON.parse(localStorage.getItem('impactmeter_responses') || '[]');
        existingData.push(data);
        localStorage.setItem('impactmeter_responses', JSON.stringify(existingData));
        console.log('Saved to localStorage as fallback');
    } catch (e) {
        console.error('Failed to save to localStorage:', e);
    }
}

// ============================================
// Utility Functions
// ============================================

function closeWindow() {
    // Try to close the window
    window.close();

    // If window.close() doesn't work (common in modern browsers),
    // redirect to a blank page or show a message
    setTimeout(() => {
        document.body.innerHTML = `
            <div style="
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                font-family: 'Inter', Arial, sans-serif;
                background: linear-gradient(135deg, #FAF3EC 0%, #F5E5D5 100%);
                color: #39373A;
                text-align: center;
                padding: 2rem;
            ">
                <h1 style="color: #EC7404; margin-bottom: 1rem;">Je kunt dit tabblad nu sluiten</h1>
                <p>Nogmaals bedankt voor je deelname!</p>
            </div>
        `;
    }, 100);
}

// Add shake animation for max selections feedback
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20%, 60% { transform: translateX(-5px); }
        40%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// ============================================
// Animation Functions
// ============================================

function createConfetti() {
    // Remove existing container if any
    const existing = document.querySelector('.confetti-container');
    if (existing) existing.remove();

    const container = document.createElement('div');
    container.classList.add('confetti-container');
    document.body.appendChild(container);

    // Create 100 confetti pieces
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');

        // Random position and delay settings
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.animationDelay = Math.random() * 4 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's'; // Between 2 and 4s

        container.appendChild(confetti);
    }

    // Cleanup after animation (5 seconds)
    setTimeout(() => {
        if (container && container.parentNode) {
            container.remove();
        }
    }, 6000);
}

// ============================================
// Debug/Admin Functions (for development)
// ============================================

function getStoredResponses() {
    const responses = JSON.parse(localStorage.getItem('impactmeter_responses') || '[]');
    console.table(responses);
    return responses;
}

function clearStoredResponses() {
    localStorage.removeItem('impactmeter_responses');
    console.log('Cleared stored responses');
}

function exportStoredResponses() {
    const responses = getStoredResponses();
    const blob = new Blob([JSON.stringify(responses, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `impactmeter_responses_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}
