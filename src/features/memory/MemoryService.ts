import { ai, db } from '../../firebase';
import { addDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

export const storeMemory = async (text: string, userId: string) => {
  try {
    const embedding = await ai.models.embedContent({
      model: 'gemini-embedding-2-preview',
      contents: text,
    });
    
    if (!embedding.embeddings || embedding.embeddings.length === 0) {
      throw new Error("Failed to generate embedding");
    }

    await addDoc(collection(db, 'users', userId, 'memories'), {
      text,
      embedding: embedding.embeddings[0].values,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error storing memory:", error);
  }
};

export const searchMemories = async (queryText: string, userId: string) => {
  try {
    // 1. Generate embedding for the query
    const embedding = await ai.models.embedContent({
      model: 'gemini-embedding-2-preview',
      contents: queryText,
    });

    if (!embedding.embeddings || embedding.embeddings.length === 0) {
      return [];
    }

    const queryEmbedding = embedding.embeddings[0].values;

    // 2. Retrieve recent memories (simple approach for now)
    const memoriesRef = collection(db, 'users', userId, 'memories');
    const q = query(memoriesRef, orderBy('timestamp', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);

    // 3. In a real RAG system, we would perform vector similarity search here.
    // For now, we return the most recent memories as context.
    return querySnapshot.docs.map(doc => doc.data().text);
  } catch (error) {
    console.error("Error searching memories:", error);
    return [];
  }
};
