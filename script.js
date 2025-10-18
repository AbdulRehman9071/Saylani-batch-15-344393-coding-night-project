// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCVKXJzBLNeHhGKwq8g_ddVw9wndMjHc-Q",
authDomain: "login-7ea26.firebaseapp.com",
projectId: "login-7ea26",
storageBucket: "login-7ea26.firebasestorage.app",
messagingSenderId: "229200213547",
appId: "1:229200213547:web:153d05c2c3e9681fa79c6e"
    };

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();


const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const loginModal = document.getElementById('loginModal');
const registerModal = document.getElementById('registerModal');
const closeModalBtns = document.querySelectorAll('.close-modal');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginError = document.getElementById('loginError');
const registerError = document.getElementById('registerError');
const dashboard = document.getElementById('dashboard');
const logoutBtn = document.getElementById('logoutBtn');
const getStartedBtn = document.getElementById('getStartedBtn');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const pitchForm = document.getElementById('pitchForm');
const pitchResults = document.getElementById('pitchResults');
const generatingSpinner = document.getElementById('generatingSpinner');
const pitchSuccess = document.getElementById('pitchSuccess');
const pitchError = document.getElementById('pitchError');
const savePitchBtn = document.getElementById('savePitchBtn');
const toneOptions = document.querySelectorAll('.tone-option');

// Current user data
let currentUser = null;
let currentTone = 'professional';

// Modal Functions
function showModal(modal) {
    modal.style.display = 'flex';
    }

function hideModal(modal) {
    modal.style.display = 'none';
clearErrors();
    }

function clearErrors() {
    loginError.style.display = 'none';
registerError.style.display = 'none';
pitchError.style.display = 'none';
pitchSuccess.style.display = 'none';
    }

function showError(element, message) {
    element.textContent = message;
element.style.display = 'block';
    }

    // Event Listeners for Modals
    loginBtn.addEventListener('click', () => showModal(loginModal));
    registerBtn.addEventListener('click', () => showModal(registerModal));
    getStartedBtn.addEventListener('click', () => showModal(registerModal));

    closeModalBtns.forEach(btn => {
    btn.addEventListener('click', function () {
        const modal = this.closest('.modal');
        hideModal(modal);
    });
    });

    showRegister.addEventListener('click', (e) => {
    e.preventDefault();
hideModal(loginModal);
showModal(registerModal);
    });

    showLogin.addEventListener('click', (e) => {
    e.preventDefault();
hideModal(registerModal);
showModal(loginModal);
    });

    // Tone Selection
    toneOptions.forEach(option => {
    option.addEventListener('click', function () {
        toneOptions.forEach(opt => opt.classList.remove('active'));
        this.classList.add('active');
        currentTone = this.getAttribute('data-tone');
    });
    });

    // Firebase Authentication
    loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
const email = document.getElementById('loginEmail').value;
const password = document.getElementById('loginPassword').value;

auth.signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
    // Signed in
    currentUser = userCredential.user;
hideModal(loginModal);
showDashboard();
            })
            .catch((error) => {
    showError(loginError, error.message);
            });
    });

    registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
const name = document.getElementById('registerName').value;
const email = document.getElementById('registerEmail').value;
const password = document.getElementById('registerPassword').value;

auth.createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
    // Signed up
    currentUser = userCredential.user;

// Update user profile
return currentUser.updateProfile({
    displayName: name
                });
            })
            .then(() => {
                // Create user document in Firestore
                return db.collection('users').doc(currentUser.uid).set({
    name: name,
email: email,
createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            })
            .then(() => {
    hideModal(registerModal);
showDashboard();
            })
            .catch((error) => {
    showError(registerError, error.message);
            });
    });

    logoutBtn.addEventListener('click', () => {
    auth.signOut().then(() => {
        currentUser = null;
        hideDashboard();
    });
    });

    // Auth State Observer
    auth.onAuthStateChanged((user) => {
        if (user) {
    currentUser = user;
showDashboard();
        } else {
    currentUser = null;
hideDashboard();
        }
    });

function showDashboard() {
    dashboard.style.display = 'block';
document.querySelector('header').style.display = 'block';
document.querySelector('.hero').style.display = 'none';
document.querySelector('.features').parentElement.style.display = 'none';
document.querySelector('footer').style.display = 'block';

// Update user info
if (currentUser.displayName) {
    userName.textContent = currentUser.displayName;
userAvatar.textContent = currentUser.displayName.charAt(0).toUpperCase();
        } else {
    userName.textContent = currentUser.email;
userAvatar.textContent = currentUser.email.charAt(0).toUpperCase();
        }
    }

function hideDashboard() {
    dashboard.style.display = 'none';
document.querySelector('header').style.display = 'block';
document.querySelector('.hero').style.display = 'block';
document.querySelector('.features').parentElement.style.display = 'block';
document.querySelector('footer').style.display = 'block';
    }

    // Pitch Generation
    pitchForm.addEventListener('submit', (e) => {
    e.preventDefault();
const startupName = document.getElementById('startupName').value;
const industry = document.getElementById('industry').value;
const ideaDescription = document.getElementById('ideaDescription').value;

// Show loading spinner
generatingSpinner.style.display = 'block';
pitchResults.style.display = 'none';
clearErrors();

        // Simulate AI pitch generation (in a real app, this would call an API)
        setTimeout(() => {
    generatingSpinner.style.display = 'none';
pitchResults.style.display = 'block';

// Generate sample content based on inputs
const baseName = startupName || generateName(ideaDescription, industry);
document.getElementById('resultName').textContent = baseName;
document.getElementById('resultTagline').textContent = generateTagline(baseName, industry, currentTone);
document.getElementById('resultPitch').textContent = generatePitch(ideaDescription, industry, currentTone);
document.getElementById('resultAudience').textContent = generateAudience(industry);
document.getElementById('resultProblemSolution').textContent = generateProblemSolution(ideaDescription, industry);

pitchSuccess.style.display = 'block';
        }, 2000);
    });

    // Save Pitch
    savePitchBtn.addEventListener('click', () => {
        if (!currentUser) return;

const pitchData = {
    name: document.getElementById('resultName').textContent,
tagline: document.getElementById('resultTagline').textContent,
pitch: document.getElementById('resultPitch').textContent,
audience: document.getElementById('resultAudience').textContent,
problemSolution: document.getElementById('resultProblemSolution').textContent,
industry: document.getElementById('industry').value,
tone: currentTone,
createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };

db.collection('users').doc(currentUser.uid).collection('pitches').add(pitchData)
            .then(() => {
    alert('Pitch saved successfully!');
            })
            .catch((error) => {
    console.error('Error saving pitch: ', error);
alert('Error saving pitch. Please try again.');
            });
    });

// Helper functions for generating sample content
function generateName(description, industry) {
        const words = description.split(' ');
const firstWord = words[0] || 'Smart';
const lastWord = words[words.length - 1] || 'Solution';
const suffixes = ['Tech', 'App', 'Hub', 'Mate', 'Connect', 'Flow', 'Genius', 'Now'];
const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];

return firstWord.charAt(0).toUpperCase() + firstWord.slice(1) + suffix;
    }

function generateTagline(name, industry, tone) {
        const taglines = {
    professional: [
`"Innovating ${industry} Solutions"`,
`"Excellence in ${industry}"`,
`"Your ${industry} Partner"`,
`"Transforming ${industry} Experiences"`
],
casual: [
`"Making ${industry} fun again"`,
`"${industry} made simple"`,
`"Your ${industry} sidekick"`,
`"Better ${industry}, together"`
],
creative: [
`"Where ${industry} meets imagination"`,
`"Redefining ${industry}"`,
`"The future of ${industry} is here"`,
`"Unleash your ${industry} potential"`
],
persuasive: [
`"The smartest way to do ${industry}"`,
`"Why settle for ordinary ${industry}?"`,
`"Experience ${industry} like never before"`,
`"The ${industry} solution you've been waiting for"`
]
        };

return taglines[tone][Math.floor(Math.random() * taglines[tone].length)];
    }

function generatePitch(description, industry, tone) {
        const pitches = {
    professional: [
`A comprehensive ${industry} platform that ${description.toLowerCase()}.`,
`Our solution addresses key challenges in ${industry} by ${description.toLowerCase()}.`,
`We provide enterprise-grade ${industry} services that ${description.toLowerCase()}.`
],
casual: [
`We're building a ${industry} app that ${description.toLowerCase()}.`,
`Our ${industry} tool helps you ${description.toLowerCase()} with ease.`,
`Think of us as your friendly ${industry} assistant that ${description.toLowerCase()}.`
],
creative: [
`Imagine a ${industry} experience that ${description.toLowerCase()} - that's what we're creating.`,
`We're reimagining ${industry} through a platform that ${description.toLowerCase()}.`,
`Our innovative approach to ${industry} means we ${description.toLowerCase()} in ways never seen before.`
],
persuasive: [
`Tired of inefficient ${industry} solutions? Our platform ${description.toLowerCase()} better than anything else.`,
`We've solved the biggest problem in ${industry} by creating a solution that ${description.toLowerCase()}.`,
`While others struggle with ${industry} challenges, we've built a platform that ${description.toLowerCase()} effortlessly.`
]
        };

return pitches[tone][Math.floor(Math.random() * pitches[tone].length)];
    }

function generateAudience(industry) {
        const audiences = {
    technology: "Tech-savvy professionals and businesses looking for innovative solutions to streamline operations and increase productivity.",
healthcare: "Patients, healthcare providers, and medical institutions seeking improved healthcare delivery and patient outcomes.",
education: "Students, educators, and educational institutions looking for enhanced learning experiences and educational tools.",
finance: "Individuals and businesses seeking financial management solutions, investment opportunities, and secure transactions.",
ecommerce: "Online shoppers and retailers looking for seamless shopping experiences and efficient business management tools.",
food: "Food enthusiasts, home cooks, and restaurants seeking culinary inspiration, recipes, and food delivery solutions.",
entertainment: "Content consumers and creators looking for engaging entertainment experiences and content distribution platforms.",
other: "Individuals and organizations seeking innovative solutions to specific challenges and opportunities."
        };

return audiences[industry] || "Individuals and organizations looking for innovative solutions to improve their daily lives and operations.";
    }

function generateProblemSolution(description, industry) {
        return `Problem: Traditional ${industry} solutions are often inefficient, expensive, or difficult to use. Solution: Our platform ${description.toLowerCase()} in a more effective, affordable, and user-friendly way.`;
}