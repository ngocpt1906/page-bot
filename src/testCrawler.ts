
import { createPost } from "./crawler/createPost";
import { FACEBOOK_AI_GROUP_IDS } from "./utils/common";
// Test function to verify crawler functionality
async function testCrawler(): Promise<void> {
  try {
    console.log("Starting crawler test...");
    await createPost(FACEBOOK_AI_GROUP_IDS[0]);
    console.log("Crawler test completed successfully");
  } catch (error) {
    console.error("Crawler test failed:", error);
    // await closeBrowser();
    process.exit(1);
  }
}

testCrawler().catch(console.error);
