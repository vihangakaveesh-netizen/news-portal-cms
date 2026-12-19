"use client"; 

import AdminNavBar from "./Admin-NavBar"; 
import { useEffect, useState } from "react"; 
import { PencilIcon, TrashIcon } from "@heroicons/react/solid"; 
import axios from "axios"; 
import Image from "next/image"; 
import { useRouter } from "next/navigation"; 

// Format a review timestamp; returns "Unknown date" for invalid values.
function formatReviewDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Unknown date" : date.toLocaleString();
}

export default function Dashboard() {

  const [userData, setUserData] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter(); 

 
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await axios.get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/`); // Fetch data from the backend API
        setUserData(result.data); // Set fetched data into the state
      } catch (error) {
        console.error("Error fetching data:", error); 
      } finally {
        setIsLoading(false); // Set loading to false after fetching completes
      }
    };
    fetchData(); 
  }, []); 

  // Handle the edit action 
  const handleEdit = (id) => {
    console.log(`Editing article with id: ${id}`); 
    router.push(`/edit-article/${id}`); // Use router to navigate to the edit page 
  };

  // Handle editorial status governance transition
  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/article/${id}/status`,
        { status: nextStatus, reviewedBy: "Editorial Admin" },
      );
      setUserData((prev) =>
        prev.map((a) =>
          a._id === id
            ? {
                ...a,
                status: res.data.status,
                reviewedBy: res.data.reviewedBy,
                reviewedAt: res.data.reviewedAt,
              }
            : a,
        ),
      );
    } catch (error) {
      console.error("Error updating article status:", error);
    }
  };

  // Handle the delete 
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this article?"); 
    if (confirmDelete) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_BACKEND_URL}/delete/${id}`); // Send DELETE request to the backend
        setUserData((prevData) => prevData.filter((article) => article._id !== id)); // Remove the deleted article from the state
        alert("Article deleted successfully!"); 
      } catch (error) {
        console.error("Error deleting article:", error); 
        alert("Failed to delete the article."); 
      }
    }
  };

  return (
    <>
      {/* Admin Navigation Bar */}
      <AdminNavBar />

      {/* Loading spinner shown while the data is being fetched */}
      {isLoading && (
        <div className="fixed inset-0 bg-gray-200 bg-opacity-75 flex justify-center items-center z-50">
          <div className="animate-spin rounded-full border-t-4 border-blue-500 w-16 h-16"></div>
        </div>
      )}

      <div className="p-4">
        <div className="w-full">
          <h1 className="text-2xl font-bold mb-4 border-t border-gray-300 pt-20">Articles</h1>
          
          {/* Table displaying the articles once loading is complete */}
          {!isLoading && (
            <div className="overflow-x-auto">
              <table className="table w-full text-left border-separate border-spacing-0">
                <thead>
                  {/* Table headers */}
                  <tr>
                    <th className="bg-gray-100 p-4">Image</th>
                    <th className="bg-gray-100 p-4">Title</th>
                    <th className="bg-gray-100 p-4">Content</th>
                    <th className="bg-gray-100 p-4">Author</th>
                    <th className="bg-gray-100 p-4">Status</th>
                    <th className="bg-gray-100 p-4">Date</th>
                    <th className="bg-gray-100 p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {/* display each article in a row */}
                  {userData.map((article) => (
                    <tr key={article._id} className="border-b">
                      {/* Display the article image */}
                      <td className="p-4">
                        {article.image ? (
                          <Image
                            src={article.image}
                            width={100}
                            height={100}
                            alt={`Image of ${article.title}`}
                            className="rounded-md"
                          />
                        ) : (
                          <span className="text-gray-500">No Image</span> // Display a fallback text if no image is available
                        )}
                      </td>
                      {/* Display title */}
                      <td className="p-4 font-bold">{article.title}</td>
                      {/* Display content */}
                      <td className="p-4 max-w-[300px] break-words">
                        {article.content.substring(0, 100)}...
                      </td>
                      {/* Display author */}
                      <td className="p-4">{article.author}</td>
                      {/* Editorial governance status */}
                      <td className="p-4">
                        <select
                          aria-label={`Editorial status for ${article.title}`}
                          value={article.status || "published"}
                          onChange={(e) => handleStatusChange(article._id, e.target.value)}
                          className="select select-bordered select-xs"
                        >
                          <option value="draft">Draft</option>
                          <option value="in_review">In Review</option>
                          <option value="published">Published</option>
                        </select>
                        {/* Governance badge: who reviewed the article and when */}
                        {article.reviewedBy && article.reviewedAt ? (
                          <div
                            className="mt-2 inline-flex flex-col rounded-md border border-green-300 bg-green-50 px-2 py-1 text-xs text-green-800"
                            title={`Reviewed by ${article.reviewedBy} on ${formatReviewDate(article.reviewedAt)}`}
                          >
                            <span className="font-semibold">Reviewed by {article.reviewedBy}</span>
                            <span>{formatReviewDate(article.reviewedAt)}</span>
                          </div>
                        ) : (
                          <div className="mt-2 inline-flex rounded-md border border-gray-300 bg-gray-50 px-2 py-1 text-xs text-gray-600">
                            Not yet reviewed
                          </div>
                        )}
                      </td>
                      {/* Format and display article date */}
                      <td className="p-4">{new Date(article.timestamp).toLocaleDateString()}</td>
                     
                      <td className="p-4 flex gap-3">
                        {/* Edit button */}
                        <button
                          aria-label="Edit Article"
                          className="btn btn-sm btn-outline btn-info"
                          onClick={() => handleEdit(article._id)} 
                        >
                          <PencilIcon className="w-7 h-7" />
                        </button>
                        {/* Delete button */}
                        <button
                          aria-label="Delete Article"
                          className="btn btn-sm btn-outline btn-error"
                          onClick={() => handleDelete(article._id)} 
                        >
                          <TrashIcon className="w-7 h-7" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
