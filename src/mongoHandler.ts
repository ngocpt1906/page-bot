import { MongoClient, Collection } from "mongodb";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

// MongoDB connection string from environment variables or default to localhost
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017";
const DB_NAME = "page-bot";
const COLLECTION_NAME = "codes";

// Interface for the document structure
interface Code {
  code: string;
  price: string | number;
  channel: string;
  used?: string;
  usedAt?: Date;
  claimedInfo?: string;
}

let client: MongoClient;
let codesCollection: Collection<Code>;

/**
 * Initialize MongoDB connection
 */
export async function initializeMongoDB(): Promise<void> {
  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db(DB_NAME);
    codesCollection = db.collection<Code>(COLLECTION_NAME);

    // Create indexes for better query performance
    await codesCollection.createIndex({ code: 1 });
    await codesCollection.createIndex({ price: 1 });
    await codesCollection.createIndex({ used: 1 });

    console.log("Successfully connected to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

/**
 * Save codes to the database
 */
export async function saveCodes(codes: { code: string; price: string; channel: string }[]): Promise<{ total: number; imported: number; duplicates: number }> {
  if (!codesCollection) {
    throw new Error("MongoDB not initialized. Call initializeMongoDB first.");
  }

  try {
    const stats = {
      total: codes.length,
      imported: 0,
      duplicates: 0
    };

    // Check each code for duplicates before inserting
    const documentsToInsert = [];
    for (const code of codes) {
      const existing = await codesCollection.findOne({ code: code.code });
      if (!existing) {
        documentsToInsert.push(code);
      } else {
        stats.duplicates++;
      }
    }

    if (documentsToInsert.length > 0) {
      await codesCollection.insertMany(documentsToInsert);
      stats.imported = documentsToInsert.length;
    }

    console.log(`Import stats - Total: ${stats.total}, Imported: ${stats.imported}, Duplicates: ${stats.duplicates}`);
    return stats;
  } catch (error) {
    console.error("Failed to save codes to MongoDB:", error);
    throw error;
  }
}

/**
 * Get an available code for a specific price
 */
export async function getAvailableCode(
  price: number,
  claimedInfo: string,
  inputCode: string,
  channel: string
): Promise<{ code: string; claimedInfo: string } | null> {
  if (!codesCollection) {
    throw new Error("MongoDB not initialized. Call initializeMongoDB first.");
  }

  try {
    // First check if the input code already exists
    const existingCode = await codesCollection.findOne({ used: inputCode });
    if (existingCode) {
      throw new Error("Code is used already");
    }

    // Then find an unused code with matching price and channel
    const unusedCode = await codesCollection.findOne({ 
      price: price, 
      channel: channel,
      used: { $exists: false } 
    });
    
    if (!unusedCode) {
      return null;
    }

    // Update the found code to used with the input code
    await codesCollection.updateOne(
      { _id: unusedCode._id },
      { $set: { used: inputCode, usedAt: new Date(), claimedInfo } }
    );

    // Return the original state
    return { code: unusedCode.code, claimedInfo };
  } catch (error) {
    console.error("Failed to get available code:", error);
    throw error;
  }
}

/**
 * Get all available prices
 */
export async function getAvailablePrices(): Promise<(string | number)[]> {
  if (!codesCollection) {
    throw new Error("MongoDB not initialized. Call initializeMongoDB first.");
  }

  try {
    const prices = await codesCollection.distinct("price", { used: { $exists: false } });
    return prices;
  } catch (error) {
    console.error("Failed to get available prices:", error);
    throw error;
  }
}

/**
 * Get count of available codes for each price and channel
 */
export async function getAvailableCodesCount(): Promise<{ [channel: string]: { [price: string]: number } }> {
  if (!codesCollection) {
    throw new Error("MongoDB not initialized. Call initializeMongoDB first.");
  }

  try {
    const result: { [channel: string]: { [price: string]: number } } = {};
    
    // Get all available codes grouped by channel and price
    const codes = await codesCollection.find({ used: { $exists: false } }).toArray();
    
    // Group codes by channel and price
    codes.forEach(code => {
      const channel = code.channel;
      const price = code.price.toString();
      
      if (!result[channel]) {
        result[channel] = {};
      }
      
      if (!result[channel][price]) {
        result[channel][price] = 0;
      }
      
      result[channel][price]++;
    });
    
    return result;
  } catch (error) {
    console.error("Failed to get available codes count:", error);
    throw error;
  }
}

/**
 * Delete all records in the codes collection
 */
export async function resetCodesCollection(): Promise<void> {
    if (!codesCollection) {
        throw new Error("MongoDB not initialized. Call initializeMongoDB first.");
    }

    try {
        await codesCollection.deleteMany({});
        console.log("Successfully reset codes collection");
    } catch (error) {
        console.error("Failed to reset codes collection:", error);
        throw error;
    }
}

/**
 * Close MongoDB connection
 */
export async function closeMongoDB(): Promise<void> {
  if (client) {
    await client.close();
    console.log("MongoDB connection closed");
  }
}
