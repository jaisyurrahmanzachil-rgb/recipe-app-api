import express from 'express';
import { db } from './config/db.js';
import { favoritesTable } from './db/schema.js';
import { and, eq } from "drizzle-orm";

const app = express();
const PORT = process.env.PORT || 5001;

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.status(200).json({ success: true });
});

app.post("/api/favorites", async (req, res) => {
  try {
    console.log("BODY:", req.body);

    const { userId, recipeId, title, image, cookTime, servings } = req.body;

    const payload = {
      userId: String(userId),
      recipeId: String(recipeId),
      title,
      image,
      cookTime,
      servings: servings ? String(servings) : null,
    };

    console.log("PAYLOAD TO DB:", payload);

    const newFavorite = await db
      .insert(favoritesTable)
      .values(payload)
      .returning();

    res.status(201).json(newFavorite[0]);
  } catch (error) {
    console.error("DB ERROR FULL:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/favorites/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

       const userFavorites = await db.select().from(favoritesTable).where(eq(favoritesTable.userId, userId));
         res.status(200).json(userFavorites);
    } catch (error) {
        console.log("ERROR fetching the favorites", error);
        res.status(500).json({ error: "Failed to fetch favorites" });
    }
})

app.delete("/api/favorites/:userId/:recipeId", async (req, res) => {
    try {
        const { userId, recipeId } = req.params;

        await db.delete(favoritesTable).where(
            and(eq(favoritesTable.userId, userId), eq(favoritesTable.recipeId, recipeId))
        )
        res.status(200).json({ message: "Favorite removed successfully" });
    } catch (error) {
        console.log("ERROR removing a favorite:", error);
        res.status(500).json({ error: "Failed to remove favorite" });
    }
})



app.listen(PORT, () => {
    console.log('Server is running on port',PORT);
});