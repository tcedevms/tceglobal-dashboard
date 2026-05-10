"use client";

import React, { useEffect } from "react";
import { useSearchParams, redirect, useRouter } from "next/navigation";
import { Suspense } from "react";
import { getUserInfos, redirectToLogin } from './../../lib/request'

// Configuration des URLs via variables d'environnement
const API_MAIN_URL = process.env.NEXT_PUBLIC_API_MAIN_URL || '';
const API_MAIN_PORT = process.env.NEXT_PUBLIC_API_MAIN_PORT || '';

const getMainApiUrl = (path: string): string => {
    const port = API_MAIN_PORT ? `:${API_MAIN_PORT}` : '';
    return `${API_MAIN_URL}${port}${path}`;
};

const VerifyContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const tkn = searchParams.get("tkn");
    const url = searchParams.get("url");
    const usr = searchParams.get("usr"); // Représente un objet utilisateur sous forme de string
    const auth = searchParams.get("auth");

    useEffect(() => {
        const fetchUserData = async (username: string, userId: string) => {
            try {
                const data = await getUserInfos(username);
                localStorage.setItem("user", data.id); // Store user id with label 'user'
                localStorage.setItem("usrI", JSON.stringify(data)); // Store the entire user object as a JSON string
                console.log("user data ", data)
                // Effectuer la requête GET après avoir récupéré les données de l'utilisateur
                if (userId && tkn) { // Vérification sur usr.id
                    const response = await fetch(getMainApiUrl(`/user/granted/${userId}`), {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${tkn}`, // Utilisation du token récupéré
                        },
                    });
                    if (response.status === 401) {
                        redirectToLogin();
                        return;
                    }
                    if (response.ok) {
                        const grantedData = await response.json();
                        console.log("grantedData", grantedData)
                        // Stocker les données dans le localStorage avec la clé "userGrantedData"
                        localStorage.setItem("userGrantedData", JSON.stringify(grantedData));
                        console.log("grantedData", grantedData);
                    } else {
                        console.log("Failed to fetch granted data:", response.statusText);
                    }
                }
            } catch (error) {
                console.log("Failed to fetch user data:", error);
            }
        };

        const run = async () => {
            if (tkn) localStorage.setItem("tkn", tkn);
            if (url) localStorage.setItem("url", url);
            if (auth) localStorage.setItem("auth", auth);

            if (usr) {
                try {
                    const userObj = JSON.parse(usr); // Parse la chaîne JSON
                    localStorage.setItem("usr", usr); // Stocke l'objet utilisateur sous forme de string

                    if (userObj.username && userObj.id) {
                        console.log("Username:", userObj.username);
                        console.log("User ID:", userObj.id);
                        await fetchUserData(userObj.username, userObj.id);
                    }
                } catch (error) {
                    console.log("Invalid user object:", error);
                }
            }

            if (usr) {
                const storedUserI = localStorage.getItem("usrI");
                if (storedUserI) {
                    router.push("/");
                } else {
                    console.log("Verify: usrI not stored yet, skipping redirect");
                }
            }
        };

        run();
    }, [tkn, url, usr, auth, router]);

    // Si `usr` n'existe pas, rediriger vers la page de connexion
    if (!usr) {
        const baseUrl = process.env.LOGIN_URL;
        redirect(`${baseUrl}/login`);
    }

    return (
        <main className="w-full flex flex-col items-center justify-center h-96">
            <h1>Vérification des informations ...</h1>
        </main>
    );
};

const Verify = () => {
    return (
        <Suspense fallback={<div>Chargement...</div>}>
            <VerifyContent />
        </Suspense>
    );
};

export default Verify;