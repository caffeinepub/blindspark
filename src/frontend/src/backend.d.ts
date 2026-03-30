import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Age = bigint;
export interface ProfileQuestionAnswers {
    question1: string;
    question2: string;
    question3: string;
}
export interface PersistentProfile {
    id: bigint;
    age: Age;
    bio: string;
    media: Media;
    principal: Principal;
    questionAnswers: ProfileQuestionAnswers;
    name: string;
    personalityTags: Array<string>;
    gender: Gender;
    orientation: Orientation;
}
export interface Media {
    voiceIntro: ExternalBlob;
    photoVault: ExternalBlob;
}
export interface UserProfile {
    name: string;
}
export enum Gender {
    man = "man",
    nonbinary = "nonbinary",
    notDisclosed = "notDisclosed",
    woman = "woman"
}
export enum Orientation {
    gay = "gay",
    asexual = "asexual",
    other = "other",
    straight = "straight",
    bisexual = "bisexual"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPersistentProfile(user: Principal): Promise<PersistentProfile>;
    getPersistentProfiles(): Promise<Array<PersistentProfile>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    savePersistentProfile(profile: PersistentProfile): Promise<void>;
}
