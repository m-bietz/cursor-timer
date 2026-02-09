// Timer configuration
const POMODORO_TIME = 25 * 60; // 25 minutes in seconds

// DOM elements
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const statusText = document.getElementById('status');
const progressCircle = document.getElementById('progress');

// Timer state
let timeRemaining = POMODORO_TIME;
let timerInterval = null;
let isRunning = false;

// Calculate the circumference of the progress circle
const circumference = 2 * Math.PI * 140; // radius = 140
progressCircle.style.strokeDasharray = circumference;

// Update the display
function updateDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    
    minutesDisplay.textContent = minutes.toString().padStart(2, '0');
    secondsDisplay.textContent = seconds.toString().padStart(2, '0');
    
    // Update progress ring
    const progress = timeRemaining / POMODORO_TIME;
    const offset = circumference * (1 - progress);
    progressCircle.style.strokeDashoffset = offset;
    
    // Update page title
    document.title = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} - Pomodoro Timer`;
}

// Start the timer
function startTimer() {
    if (isRunning) {
        // Pause the timer
        clearInterval(timerInterval);
        isRunning = false;
        startBtn.textContent = 'Resume';
        startBtn.classList.remove('running');
        startBtn.classList.add('paused');
        statusText.textContent = 'Paused';
    } else {
        // Start or resume the timer
        isRunning = true;
        startBtn.textContent = 'Pause';
        startBtn.classList.remove('paused');
        startBtn.classList.add('running');
        statusText.textContent = 'Focus time!';
        
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateDisplay();
            
            if (timeRemaining <= 0) {
                timerComplete();
            }
        }, 1000);
    }
}

// Reset the timer
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    timeRemaining = POMODORO_TIME;
    
    startBtn.textContent = 'Start';
    startBtn.classList.remove('running', 'paused');
    statusText.textContent = 'Ready to focus';
    
    updateDisplay();
    document.title = 'Pomodoro Timer';
}

// Timer complete
function timerComplete() {
    clearInterval(timerInterval);
    isRunning = false;
    
    startBtn.textContent = 'Start';
    startBtn.classList.remove('running', 'paused');
    statusText.textContent = 'Great work! Take a break.';
    
    // Play notification sound (if supported)
    playNotificationSound();
    
    // Show notification (if permitted)
    showNotification();
}

// Play a simple notification sound
function playNotificationSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Show browser notification
function showNotification() {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Pomodoro Complete!', {
            body: 'Great work! Time for a break.',
            icon: '🍅'
        });
    }
}

// Request notification permission on page load
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Event listeners
startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);

// Initialize
updateDisplay();
requestNotificationPermission();
