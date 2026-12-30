import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebase-config";
import { blogSlug, titleSlug } from "../seo/site";

// Fetch all published blogs for blog listing pages
export const fetchPublishedBlogs = async () => {
  try {
    const q = query(
      collection(db, "blogs"),
      where("status", "==", "published"),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        // Convert to your existing format for compatibility
        routeName: blogSlug(data),
        ImageUrl: data.imgLink,
        title: data.blogTitle,
        date: data.datePosted,
      };
    });
  } catch (error) {
    console.error("Error fetching published blogs:", error);
    return [];
  }
};

// Fetch single blog by route name for BlogPage
export const fetchBlogByRouteName = async (routeName) => {
  try {
    const blogs = await fetchPublishedBlogs();
    return (
      blogs.find((blog) => blog.routeName === routeName) ||
      blogs.find((blog) => titleSlug(blog) === routeName)
    );
  } catch (error) {
    console.error("Error fetching blog by route name:", error);
    return null;
  }
};

// Convert Firebase blog data to match your BlogContent format
export const convertToLegacyFormat = (blogs) => {
  const legacyFormat = {};

  blogs.forEach((blog) => {
    legacyFormat[blog.routeName] = {
      id: blog.id,
      blogTitle: blog.blogTitle,
      datePosted: blog.datePosted,
      imgLink: blog.imgLink,
      blogContent: blog.blogContent,
    };
  });

  return legacyFormat;
};
