import { Client, TablesDB, ID, Query } from "react-native-appwrite";
import { Movie, TrendingMovie } from "@/interfaces/interfaces"; // Ensure both are imported

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const TABLE_ID = process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID!; // Same ID, just renamed variable for clarity

const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);

// 1. Initialize TablesDB instead of Databases
const tables = new TablesDB(client);

export const updateSearchCount = async (query: string, movie: Movie) => {
  try {
    // 2. listRows instead of listDocuments
    const result = await tables.listRows({
      databaseId: DATABASE_ID,
      tableId: TABLE_ID,
      queries: [Query.equal("searchTerm", query)],
    });

    if (result.rows.length > 0) {  
      const existingRow = result.rows[0];
      
      // 3. updateRow instead of updateDocument
      // Tip: You can also use tables.incrementRowColumn() for the count!
      await tables.updateRow({
        databaseId: DATABASE_ID,
        tableId: TABLE_ID,
        rowId: existingRow.$id,
        data: {
          count: (existingRow.count || 0) + 1,
        }
      });
    } else {
      // 4. createRow instead of createDocument
      await tables.createRow({

        databaseId: DATABASE_ID,
        tableId: TABLE_ID,
        rowId: ID.unique(),
        data: {
          searchTerm: query,
          movie_id: movie.id,
          title: movie.title,
          count: 1,
          poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        }
      });
    }
  } catch (error) {
    console.error("Error updating search count:", error);
    throw error;
  }
};

export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined> => {
  try {
    // 5. listRows with standard ordering queries
    const result = await tables.listRows({
      databaseId: DATABASE_ID,
      tableId: TABLE_ID,
      queries: [
        Query.limit(5),
        Query.orderDesc("count"),
      ],
    });

    // In the new SDK, results are under .rows instead of .documents
    return result.rows as unknown as TrendingMovie[];
  } catch (error) {
    console.error("Error fetching trending movies:", error);
    return undefined;
  }
};

