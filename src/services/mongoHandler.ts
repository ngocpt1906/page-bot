import { MongoClient, Collection, ObjectId } from "mongodb";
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

interface Post {
  userId: number;
  chatId: number;
  keywords: string;
  generatedContent: string;
  images: Array<{
    filename: string;
    path: string;
    mimeType: string;
  }>;
  createdAt: Date;
  status: 'draft' | 'pending' | 'published';
}

let client: MongoClient;
let codesCollection: Collection<Code>;
let postsCollection: Collection<Post>;

/**
 * Initialize MongoDB connection
 */
export async function initializeMongoDB(): Promise<void> {
  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();

    const db = client.db(DB_NAME);
    codesCollection = db.collection<Code>(COLLECTION_NAME);
    postsCollection = db.collection<Post>('posts');

    console.log("Successfully connected to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

/**
 * Create a new post
 */
export async function createPost(postData: Omit<Post, 'createdAt' | 'status'>): Promise<Post> {
  const post: Post = {
    ...postData,
    createdAt: new Date(),
    status: 'draft'
  };
  
  await postsCollection.insertOne(post);
  return post;
}

/**
 * Update an existing post
 */
export async function updatePost(postId: string, updateData: Partial<Post>): Promise<void> {
  await postsCollection.updateOne(
    { _id: new ObjectId(postId) },
    { $set: updateData }
  );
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
