"use client";

import { Suspense } from "react";
import { Spinner } from "@/components/spinner";
import { useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import HomeNavBar from "./Home-NavBar";

export default function Dashboard() {
  const [userData, setUserData] = useState([]); 
  const [modalData, setModalData] = useState(null); 
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    fetchData();
  }, [searchQuery, categoryFilter]);

  // Fetch articles from the backend
  const fetchData = async () => {
    try {
      const params = new URLSearchParams({ status: "published" });
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (categoryFilter !== "All") params.set("category", categoryFilter);
      const result = await axios(`${process.env.NEXT_PUBLIC_BACKEND_URL}/?${params.toString()}`);
      setUserData(result.data); // Store fetched articles
    } catch (error) {
      console.error("Something went wrong:", error);
    } finally {
      setIsLoading(false); 
    }
  };

  // Open the modal and set the current article data
  const openModal = (article) => {
    setModalData(article);
    document.getElementById("article-modal").classList.remove("hidden");
  };

  // Close the modal and reset modal data
  const closeModal = () => {
    setModalData(null);
    document.getElementById("article-modal").classList.add("hidden");
  };

  return (
    <>
      <HomeNavBar />

      {/* loading animation */}
      {isLoading && (
        <div className="fixed inset-0 bg-gray-200 bg-opacity-75 flex justify-center items-center z-50">
          <div className="animate-spin rounded-full border-t-4 border-blue-500 w-16 h-16"></div>
        </div>
      )}

      <div className="p-4">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pt-20">
          <h1 className="text-2xl font-bold">Articles</h1>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input input-bordered input-sm"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="select select-bordered select-sm"
            >
              <option value="All">All Categories</option>
              <option value="General">General</option>
              <option value="Technology">Technology</option>
              <option value="Business">Business</option>
              <option value="World">World</option>
            </select>
          </div>
        </div>
        
     
        {!isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {userData.map((article, index) => (
              <div
                key={article._id || index} 
                className="card bg-white shadow-md rounded-xl overflow-hidden flex flex-col border"
              >
                <figure
                  className="h-48 w-full relative cursor-pointer"
                  onClick={() => openModal(article)}
                >
                  <Image
                    src={article.image} 
                    alt={article.title}
                    layout="fill"
                    objectFit="cover"
                    className="rounded-t-xl"
                  />
                </figure>
                <div className="card-body p-4 rounded-b-xl">
                  <h2 className="text-2xl font-semibold">{article.title.toUpperCase()}</h2>
                  <div className="text-gray-500 text-xs mt-2">
                    <p>Author: {article.author}</p>
                    <p>Date: {new Date(article.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <div
        id="article-modal"
        className="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div className="bg-white rounded-lg shadow-lg max-w-lg w-full relative p-6">
          <button
            onClick={closeModal}
            className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
          >
            ✕
          </button>
          {modalData && (
            <>
              <h3 className="text-xl text-gray-600 font-bold mb-4">
                {modalData.title.toUpperCase()}
              </h3>
              <div
                className="text-black mb-4"
                dangerouslySetInnerHTML={{ __html: modalData.content }}
              ></div>
              <div className="text-gray-500 text-sm">
                <p>Author: {modalData.author}</p>
                <p>Date: {new Date(modalData.timestamp).toLocaleDateString()}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
