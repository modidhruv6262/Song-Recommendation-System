# 🎵 Bollywood Music AI Recommender

![UI Theme](https://img.shields.io/badge/UI_Theme-Aurora_Glassmorphism-FF0844?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-Flask-000000?style=for-the-badge&logo=flask)
![Machine Learning](https://img.shields.io/badge/ML-Scikit_Learn-F7931E?style=for-the-badge&logo=scikit-learn)
![Frontend](https://img.shields.io/badge/Frontend-Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript)

A full-stack, single-page web application (SPA) that provides intelligent Bollywood music recommendations. Powered by a custom Machine Learning pipeline, this app utilizes **Content-Based Filtering** and **TF-IDF Natural Language Processing (NLP)** to understand musical metadata and deliver highly accurate song matches.

The user interface features a custom-built, responsive **Aurora Glassmorphism** aesthetic, complete with infinite scrolling and live dynamic search capabilities.

---

## ✨ Key Features

* **🧠 Dual-Layer Recommendation Engine:** Uses a pre-computed Cosine Similarity matrix for blazing-fast exact matches, and a TF-IDF Natural Language Processing fallback for contextual searches.
* **⚡ Live Dynamic Search:** Real-time song suggestions via a custom dropdown menu as you type.
* **♾️ Infinite Scrolling:** Lazily loads batches of songs using the IntersectionObserver API to ensure zero performance bottlenecks.
* **🎨 Premium Aurora UI:** Custom CSS architecture featuring frosted glass cards, glowing gradient dividers, and smooth hover animations.

## Screenshots

### 1) Home page

<img width="1905" height="1079" alt="Home" src="https://github.com/user-attachments/assets/3ec22f76-31c9-4223-8880-c8a37a03aacc" />

---

### 2) Search Recommendation

<img width="1903" height="1078" alt="search_reco" src="https://github.com/user-attachments/assets/e55ca508-6014-4592-bd1a-aed17ec023b7" />

---

### 3) Searched song and recomm song

<img width="1904" height="1074" alt="reco" src="https://github.com/user-attachments/assets/89bc26f2-c42d-4f29-8976-b625da877ad2" />


## 🛠️ Architecture & Tech Stack

**Dependencies:** Python 3, Flask, Pandas, Scikit-Learn | HTML5, CSS3, Vanilla JS  

### 📂 Directory Structure

```text
bollywood-music-ai/
├── app.py                 
├── requirements.txt       
├── models/                
│   ├── songs_df.pkl       
│   ├── similarity.pkl     
│   └── tfidf.pkl          
├── static/                
│   ├── style.css          
│   └── main.js            
└── templates/             
    └── index.html
```

### 🚀 Launching the App
Follow these two simple steps to spin up the ML backend and launch the Aurora UI on your local machine.

**Step 1:** Install Dependencies

Navigate to the project folder in your terminal and install the required Python packages:

```text
pip install -r requirements.txt
```
**Step 2:** Start the Server

Boot up the Flask backend:

```text
python app.py
```
🎉 You're all set! Open your browser and go to http://127.0.0.1:5000 to start exploring music.

**Author:** Dhruv Modi | [GitHub Profile](https://github.com/modidhruv6262)  
