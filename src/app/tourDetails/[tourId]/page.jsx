import { notFound } from "next/navigation";
import TourDetailsPage from "@/templates/TourDetailsPage";

async function TourDetails({ params }) {
  const { tourId } = await params;
  const res = await fetch(`${process.env.BASE_URL_SERVER}/tour/${tourId}`, {
    method: "GET",
    credentials: "include",
  });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error("Failed to load tour.");
  const data = await res.json();

  return <TourDetailsPage data={data }/>;
}

export default TourDetails;
