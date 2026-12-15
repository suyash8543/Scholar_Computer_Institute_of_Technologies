import { useState, useEffect, useRef, useCallback } from "react";

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

import Hero from "../components/home/Hero";
import Features from "../components/home/Features";
import CoursesPreview from "../components/home/CoursesPreview";
import Testimonials from "../components/home/Testimonials";
import BonusCourses from "../components/home/BonusCourses";

import api from "../api/api";

function Home() {

    const [showPopup, setShowPopup] = useState(true);

    const [scholarshipLink, setScholarshipLink] = useState("");
    const [linkLoading, setLinkLoading] = useState(true);
    const [linkError, setLinkError] = useState(false);
    const isMountedRef = useRef(true);

    const fetchScholarshipLink = useCallback(async (signal) => {
        setLinkLoading(true);
        setLinkError(false);

        const maxAttempts = 3;
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const res = await api.get("/settings/testlink", { signal });
                if (!isMountedRef.current || signal?.aborted) return;

                setScholarshipLink((res.data?.value || "").trim());
                setLinkLoading(false);
                return;
            } catch (err) {
                if (signal?.aborted || err.name === "CanceledError" || err.code === "ERR_CANCELED") {
                    return;
                }
                console.log(`Scholarship link fetch attempt ${attempt} failed:`, err);

                if (attempt < maxAttempts) {
                    await new Promise((resolve) => setTimeout(resolve, 1500));
                    if (!isMountedRef.current || signal?.aborted) return;
                } else if (isMountedRef.current) {
                    setLinkError(true);
                    setLinkLoading(false);
                }
            }
        }
    }, []);

    useEffect(() => {
        isMountedRef.current = true;
        const controller = new AbortController();
        fetchScholarshipLink(controller.signal);

        return () => {
            isMountedRef.current = false;
            controller.abort();
        };
    }, [fetchScholarshipLink]);

    const normalizeExternalUrl = (url) => {
        const trimmed = url.trim();
        if (/^https?:\/\//i.test(trimmed)) {
            return trimmed;
        }
        return `https://${trimmed}`;
    };

    return (
        <>
            <Navbar />

            {/* SCHOLARSHIP POPUP */}

            {showPopup && (
                <div className="popup-overlay">

                    <div className="scholarship-popup">

                        <button
                            className="popup-close"
                            onClick={() => setShowPopup(false)}
                        >
                            ✕
                        </button>

                        <div className="popup-badge">
                            Scholarship Test 2026
                        </div>

                        <h2>
                            Win Up To 100% Scholarship
                        </h2>

                        <p>
                            Appear in Scholar Institute Scholarship Test and get
                            fee discounts based on your marks.
                        </p>

                        <div className="scholarship-marks">

                            <div className="mark-card">
                                <h3>90%+</h3>
                                <p>100% Scholarship</p>
                            </div>

                            <div className="mark-card">
                                <h3>75%+</h3>
                                <p>50% Scholarship</p>
                            </div>

                            <div className="mark-card">
                                <h3>60%+</h3>
                                <p>25% Scholarship</p>
                            </div>

                        </div>

                        <button
                            className="apply-btn"
                            disabled={linkLoading}
                            onClick={() => {
                                if (linkLoading) return;

                                if (linkError && !scholarshipLink) {
                                    fetchScholarshipLink();
                                    return;
                                }

                                console.log("Scholarship Link:", scholarshipLink);
                                if (scholarshipLink && scholarshipLink.trim() !== "") {
                                    window.open(normalizeExternalUrl(scholarshipLink), "_blank", "noopener,noreferrer");
                                } else {
                                    alert("Scholarship test is not available yet.");
                                }
                            }}
                        >
                            {linkLoading
                                ? "Loading Link..."
                                : linkError && !scholarshipLink
                                    ? "Retry Loading Link"
                                    : "Apply Now"}
                        </button>

                    </div>

                </div>
            )}

            {/* HOME CONTENT */}

            <Hero />

            <Features />

            <CoursesPreview />

            <Testimonials />

            <BonusCourses />

            <Footer />
        </>
    );
}

export default Home;
