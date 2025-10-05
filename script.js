// === Firebase Config ===
const firebaseConfig = {
    apiKey: "AIzaSyC1EAALyXawJLcTrfzugB1r-T41Z6j00pM",
    authDomain: "e-voting-5d526.firebaseapp.com",
    projectId: "e-voting-5d526",
    storageBucket: "e-voting-5d526.firebasestorage.app",
    messagingSenderId: "121373296999",
    appId: "1:121373296999:web:e6f53ab389531dc16b07c2",
    measurementId: "G-22P90JGNCB"
  };

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// === ADMIN EMAIL ===
const ADMIN_EMAIL = "youremail@gmail.com"; // only you can login as admin

// === Login & Signup ===
const loginBtn = document.getElementById('loginBtn');
const signupBtn = document.getElementById('signupBtn');

if (loginBtn) {
  loginBtn.addEventListener('click', async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try {
      const userCredential = await firebase.signInWithEmailAndPassword(auth, email, password);
      if (email === ADMIN_EMAIL) {
        window.location.href = "admin.html";
      } else {
        window.location.href = "user.html";
      }
    } catch (err) {
      alert(err.message);
    }
  });
}

if (signupBtn) {
  signupBtn.addEventListener('click', async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try {
      await firebase.createUserWithEmailAndPassword(auth, email, password);
      alert("Signup successful! You can now login.");
    } catch (err) {
      alert(err.message);
    }
  });
}


// === Logout ===
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    await firebase.signOut(auth);
    window.location.href = "index.html";
  });
}

// === User Voting Logic ===
const voteButtons = document.querySelectorAll('.voteBtn');
if (voteButtons.length > 0) {
  firebase.onAuthStateChanged(auth, user => {
    if (!user) window.location.href = "index.html";

    voteButtons.forEach(btn => {
      btn.addEventListener('click', async () => {
        const candidate = btn.dataset.candidate;
        const userDoc = firebase.doc(db, "votes", user.uid);
        const docSnap = await firebase.getDoc(userDoc);

        if (docSnap.exists()) {
          document.getElementById("status").innerText = "You have already voted!";
        } else {
          await firebase.setDoc(userDoc, {
            email: user.email,
            candidate: candidate,
            timestamp: new Date()
          });
          document.getElementById("status").innerText = `You voted for ${candidate}`;
          voteButtons.forEach(b => b.disabled = true);
        }
      });
    });
  });
}


// === Admin Dashboard ===
const votesTable = document.getElementById("votesTable");
if (votesTable) {
  firebase.onAuthStateChanged(auth, async user => {
    if (!user || user.email !== ADMIN_EMAIL) {
      window.location.href = "index.html";
      return;
    }
    const snapshot = await firebase.getDocs(firebase.collection(db, "votes"));
    let count = 0;
    snapshot.forEach(doc => {
      const data = doc.data();
      const row = votesTable.insertRow();
      row.insertCell(0).innerText = data.email;
      row.insertCell(1).innerText = data.candidate;
      count++;
    });
    document.getElementById("totalVotes").innerText = `Total Votes: ${count}`;
  });
}
