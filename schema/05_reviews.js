// Creates the reviews collection with $jsonSchema validation.
// Run: mongosh -u admin -p --file /schema/05_reviews.js  (Git Bash: //schema/...)
// WARNING: drops the existing collection (setup script, rebuilds from scratch).

db = db.getSiblingDB("food_delivery");

db.reviews.drop();

db.createCollection("reviews", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["orderId", "userId", "restaurantId", "rating", "createdAt"],
      properties: {
        // References: only the _id of the other document is stored.
        orderId: { bsonType: "objectId" },
        userId: { bsonType: "objectId" },
        restaurantId: { bsonType: "objectId" },
        rating: {
          bsonType: "int",
          minimum: 1,
          maximum: 5
        },
        comment: {
          bsonType: "string",
          maxLength: 200
        },
        createdAt: { bsonType: "date" },
      },
    },
  },
});

print("reviews collection created with schema validation");
