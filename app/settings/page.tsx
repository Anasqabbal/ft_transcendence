"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PlayerSettings } from "@/components/settings/PlayerSettings";
import { UploadPopup } from "@/components/settings/UploadPopup";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [isBannerHovered, setIsBannerHovered] = useState(false);
  const [isAvatarHovered, setIsAvatarHovered] = useState(false);
  const [uploadMode, setUploadMode] = useState<"avatar" | "cover" | null>(null);
  const [user, setUser] = useState<any>(null);
  const [Loading, setLoading] = useState<boolean>(true);

  const fetchProfile = async () => {
    try {
        const res = await api.get('/me');
        if (res.data.success) {
            setUser(res.data.user);
        }
    } catch (err) {
        console.error("Failed to fetch user:", err);
    }
    finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (Loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <p className="text-[#a7f641] font-bebas text-2xl">Loading Settings...</p>
      </div>
    );
  } 
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center flex-col gap-4">
        <p className="text-[#da0882] font-bebas text-2xl">No user found. Please log in.</p>
        <button
            onClick={() => router.push('/home')}
            className="font-bebas text-[18px] sm:text-[22px] py-2 sm:py-3 px-6 sm:px-8 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat bg-[url('/assets/redbutt.png')] text-[#52015a] border-2 border-[#8d049a] shadow-[0_0_15px_rgba(218,8,130,0.5)] hover:shadow-[0_0_25px_rgba(218,8,130,0.7)] hover:scale-105"
        >
            BACK TO LOGIN
        </button>
      </div>
    );
  }

  const handleUpload = async (file: File) => {
    if (!user) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", uploadMode as string);

    try {
      const res = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        fetchProfile();
        setUploadMode(null);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-black text-white overflow-auto flex flex-col">

      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/assets/bg22.jpg"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
      </div>


      <Navbar activePage="null" />


      <div className="relative z-10 flex-grow w-full mx-auto max-w-7xl pt-6 px-4 sm:px-6 md:px-8 pb-6">

        <div className="mb-6">
          <div
            className="relative rounded-lg border-2 border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.3)] overflow-hidden"
            onMouseEnter={() => setIsBannerHovered(true)}
            onMouseLeave={() => setIsBannerHovered(false)}
          >

            <div
              style={{
                backgroundImage: `linear-gradient(to right, rgba(130, 8, 218, 0.7), rgba(0, 0, 0, 0.5)), url('${user?.banner}')`,
              }}
              className="bg-cover bg-center p-4 sm:p-6 md:p-8 lg:p-12"
            >

              <div
                className={`absolute inset-0 bg-black/60 transition-opacity duration-300 flex items-center justify-center z-20 pointer-events-none ${
                  isBannerHovered ? "opacity-100" : "opacity-0"
                }`}
              >
                <button
                  className="flex items-center gap-2 px-6 py-3 text-black font-bebas text-[18px] text-white sm:text-[20px] md:text-[22px] rounded-lg transition-all duration-300 hover:scale-105 pointer-events-auto"
                  onClick={() => setUploadMode("cover")}
                >
                  UPDATE PICTURE
                </button>
              </div>


              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">

                <div
                  className="relative z-30 cursor-pointer"
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    setIsAvatarHovered(true);
                    setIsBannerHovered(false);
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    setIsAvatarHovered(false);
                    setIsBannerHovered(true);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setUploadMode("avatar");
                  }}
                >
                  <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-4 border-[#a7f641] bg-[rgba(167,246,65,0.2)] shadow-[0_0_15px_rgba(167,246,65,0.5)] overflow-hidden">
                    <Image
                      src={(() => { const imgUrl = (user?.img as unknown as string) || "/assets/logo.png"; return imgUrl.startsWith("http") ? imgUrl : `${imgUrl}`; })()}
                      alt={user?.username || "user"}
                      fill
                      unoptimized
                      className="h-full w-full object-cover"
                    />

                    <div
                      className={`absolute inset-0 bg-black/60 rounded-full transition-opacity duration-300 ${
                        isAvatarHovered ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </div>
                </div>


                <div className="text-center sm:text-left">
                  <h1 className="font-bebas text-[32px] sm:text-[36px] md:text-[40px] leading-none text-white">
                    {user?.username || "Player Name"}
                  </h1>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <PlayerSettings user={user} />
        </div>
      </div>

      <div className="relative z-10 w-full mt-auto">
        <Footer />
      </div>

      {uploadMode && (
        <UploadPopup
          mode={uploadMode}
          onClose={() => setUploadMode(null)}
          onUpload={handleUpload}
        />
      )}
    </div>
  );
}