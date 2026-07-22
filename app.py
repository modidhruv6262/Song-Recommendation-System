from flask import Flask, request, jsonify, render_template
import pickle
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

df = pickle.load(open("models/songs_df.pkl", "rb"))
similarity = pickle.load(open("models/similarity.pkl", "rb"))
tfidf = pickle.load(open("models/tfidf.pkl", "rb"))

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/songs")
def get_all_songs():
    page = int(request.args.get("page", 1))
    limit = int(request.args.get("limit", 20))
    
    start = (page - 1) * limit
    end = start + limit
    
    paginated_df = df.iloc[start:end]
    
    results = []
    for _, row in paginated_df.iterrows():
        results.append({
            "song_name": row['song_name'],
            "artist": row['artist'],
            "thumbnail": row['thumbnail'] if pd.notna(row['thumbnail']) else None,
            "album": row['album'] if pd.notna(row['album']) else "Unknown Album",
            "genre": row['genre'] if pd.notna(row['genre']) else "Unknown Genre",
            "release": int(row['release']) if pd.notna(row['release']) else "Unknown Year"
        })
        
    has_next = end < len(df)
    return jsonify({"results": results, "has_next": has_next})

@app.route("/api/suggestions")
def get_suggestions():
    query = request.args.get("q", "")
    if not query:
        return jsonify([])
    
    matches = df[df['song_name'].str.contains(query, case=False, na=False)]['song_name'].unique()
    suggestions = [f"Search for: {query}"] + list(matches[:10])
    return jsonify(suggestions)

@app.route("/api/recommend")
def get_recommendations():
    query = request.args.get("q", "")
    if not query:
        return jsonify({"error": "No query provided"})
    
    if query.startswith("Search for: "):
        query = query.replace("Search for: ", "").strip()
    else:
        query = query.strip()

    song_lower = query.lower()
    exact_match = df[df["song_name"].str.lower() == song_lower]

    results = []

    if not exact_match.empty:
        idx = exact_match.index[0]
        distance = similarity[idx]
        song_list = sorted(list(enumerate(distance)), reverse=True, key=lambda x: x[1])[1:6]
        
        results.append({
            "song_name": df.iloc[idx]['song_name'],
            "artist": df.iloc[idx]['artist'],
            "thumbnail": df.iloc[idx]['thumbnail'] if pd.notna(df.iloc[idx]['thumbnail']) else None,
            "album": df.iloc[idx]['album'] if pd.notna(df.iloc[idx]['album']) else "Unknown Album",
            "genre": df.iloc[idx]['genre'] if pd.notna(df.iloc[idx]['genre']) else "Unknown Genre",
            "release": int(df.iloc[idx]['release']) if pd.notna(df.iloc[idx]['release']) else "Unknown Year",
            "is_searched": True
        })

        for i, score in song_list:
            results.append({
                "song_name": df.iloc[i]['song_name'],
                "artist": df.iloc[i]['artist'],
                "thumbnail": df.iloc[i]['thumbnail'] if pd.notna(df.iloc[i]['thumbnail']) else None,
                "album": df.iloc[i]['album'] if pd.notna(df.iloc[i]['album']) else "Unknown Album",
                "genre": df.iloc[i]['genre'] if pd.notna(df.iloc[i]['genre']) else "Unknown Genre",
                "release": int(df.iloc[i]['release']) if pd.notna(df.iloc[i]['release']) else "Unknown Year",
                "is_searched": False
            })
        return jsonify({"status": "exact", "results": results, "query": query})
    else:
        query_vec = tfidf.transform([song_lower])
        dataset_vecs = tfidf.transform(df['combine'])
        
        cosine_sim = cosine_similarity(query_vec, dataset_vecs).flatten()
        top_indices = cosine_sim.argsort()[-5:][::-1]
        
        for i in top_indices:
            if cosine_sim[i] > 0:
                results.append({
                    "song_name": df.iloc[i]['song_name'],
                    "artist": df.iloc[i]['artist'],
                    "thumbnail": df.iloc[i]['thumbnail'] if pd.notna(df.iloc[i]['thumbnail']) else None,
                    "album": df.iloc[i]['album'] if pd.notna(df.iloc[i]['album']) else "Unknown Album",
                    "genre": df.iloc[i]['genre'] if pd.notna(df.iloc[i]['genre']) else "Unknown Genre",
                    "release": int(df.iloc[i]['release']) if pd.notna(df.iloc[i]['release']) else "Unknown Year",
                    "is_searched": False
                })
        
        if not results:
            return jsonify({"status": "not_found", "results": []})
        
        return jsonify({"status": "nlp", "results": results, "query": query})

if __name__ == '__main__':
    app.run(debug=True)