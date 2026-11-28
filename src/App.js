import React, { useState, useEffect } from "react";
import { Star, StarOff, ArrowLeft, ArrowRight, Filter } from "lucide-react";

function App() {
  const [selectedImages, setSelectedImages] = useState([]);
  const [images, setImages] = useState([]);
  const [ratings, setRatings] = useState({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [filterRating, setFilterRating] = useState(null);

  // Get filtered images based on rating
  const filteredImages = images.filter((image) => {
    if (filterRating === null) return true;
    return ratings[image.id] === filterRating;
  });

  const resizeImage = (file) => {
    return new Promise((resolve) => {
      // Create an image element
      const img = new Image();
      img.src = URL.createObjectURL(file);

      img.onload = () => {
        // Create canvas
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // Set desired dimensions (e.g., 800x600)
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;

        let width = img.width;
        let height = img.height;

        // Calculate new dimensions maintaining aspect ratio
        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        // Resize image
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob and resolve
        canvas.toBlob(
          (blob) => {
            resolve(URL.createObjectURL(blob));
          },
          "image/jpeg",
          0.9
        );
      };
    });
  };

  const handleFileSelect = async (event) => {
    const fileList = event.target.files;
    const newImages = [];

    // Process each image
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const resizedUrl = await resizeImage(file);
      newImages.push({
        id: i,
        url: resizedUrl,
        name: file.name,
        originalUrl: URL.createObjectURL(file),
      });
    }

    setImages(newImages);
    setCurrentImageIndex(0);
  };

  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === "ArrowLeft") {
        setCurrentImageIndex((prev) =>
          prev > 0 ? prev - 1 : filteredImages.length - 1
        );
      } else if (event.key === "ArrowRight") {
        setCurrentImageIndex((prev) =>
          prev < filteredImages.length - 1 ? prev + 1 : 0
        );
      } else if (["0", "1", "2", "3", "4", "5"].includes(event.key)) {
        const rating = parseInt(event.key);
        if (filteredImages[currentImageIndex]) {
          handleRating(filteredImages[currentImageIndex].id, rating);
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [filteredImages, currentImageIndex]);

  const handleRating = (imageId, rating) => {
    const currentRatings = { ...ratings };
    currentRatings[imageId] = rating;
    setRatings(currentRatings);
  };

  const navigateImage = (direction) => {
    if (direction === "next") {
      setCurrentImageIndex((prev) =>
        prev < filteredImages.length - 1 ? prev + 1 : 0
      );
    } else {
      setCurrentImageIndex((prev) =>
        prev > 0 ? prev - 1 : filteredImages.length - 1
      );
    }
  };

  // Count images by rating
  const ratingCounts = images.reduce((acc, image) => {
    const rating = ratings[image.id];
    if (rating !== undefined) {
      acc[rating] = (acc[rating] || 0) + 1;
    }
    return acc;
  }, {});

  const StarRating = ({ imageId }) => {
    const currentRating = ratings[imageId] || 0;

    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRating(imageId, star)}
            className="focus:outline-none"
          >
            {star <= currentRating ? (
              <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
            ) : (
              <StarOff className="w-6 h-6 text-gray-400" />
            )}
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-600">
          Press 0-5 to rate |{" "}
          {currentRating > 0 ? `Current: ${currentRating} stars` : "No rating"}
        </span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Upload and Filter Section */}
      <div className="mb-6 max-w-4xl mx-auto">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="mb-4 block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />

        {/* Filter Controls */}
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <div className="flex space-x-2">
            {[null, 5, 4, 3, 2, 1, 0].map((rating) => (
              <button
                key={rating === null ? "all" : rating}
                onClick={() => setFilterRating(rating)}
                className={`px-3 py-1 rounded-full text-sm ${
                  filterRating === rating
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {rating === null ? "All" : `${rating}★`}
                {rating !== null &&
                  ratingCounts[rating] &&
                  ` (${ratingCounts[rating]})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Instructions */}
      {filteredImages.length > 0 && (
        <div className="mb-4 text-center text-gray-600">
          Use ← → arrow keys to navigate | Press 0-5 to rate images
        </div>
      )}

      {/* Current Image Display */}
      {filteredImages.length > 0 ? (
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Navigation Controls */}
            <div className="flex justify-between items-center p-4 bg-gray-50">
              <button
                onClick={() => navigateImage("prev")}
                className="p-2 hover:bg-gray-200 rounded-full"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <span className="text-sm text-gray-600">
                Image {currentImageIndex + 1} of {filteredImages.length}
              </span>
              <button
                onClick={() => navigateImage("next")}
                className="p-2 hover:bg-gray-200 rounded-full"
              >
                <ArrowRight className="w-6 h-6" />
              </button>
            </div>

            {/* Image */}
            <div className="relative" style={{ height: "600px" }}>
              <img
                src={filteredImages[currentImageIndex]?.url}
                alt={filteredImages[currentImageIndex]?.name}
                className="absolute w-full h-full object-contain"
              />
            </div>

            {/* Image Info and Rating */}
            <div className="p-4">
              <p className="text-sm text-gray-600 mb-2">
                {filteredImages[currentImageIndex]?.name}
              </p>
              <StarRating imageId={filteredImages[currentImageIndex]?.id} />
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-600">
          {images.length > 0
            ? "No images match the selected filter"
            : "Upload images to begin"}
        </div>
      )}

      {/* Rating Summary */}
      {images.length > 0 && (
        <div className="mt-8 max-w-4xl mx-auto bg-white rounded-lg shadow-md p-4">
          <h2 className="text-lg font-semibold mb-4">Rating Summary</h2>
          <div className="grid grid-cols-2 gap-4">
            {[5, 4, 3, 2, 1, 0].map((rating) => (
              <div key={rating} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{rating} stars:</span>
                <span className="font-medium">
                  {ratingCounts[rating] || 0} images
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
