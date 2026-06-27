export type Role = "User" | "Admin" | "SuperAdmin";
export interface User {
  userId?: number;
  id?: number;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phoneNumber?: string;
  cityId?: number;
  cityName?: string;
  role?: Role;
  isBanned?: boolean;
}
export interface LoginResponse {
  user: User;
  token: string;
  refreshToken?: string;
  expiresOn?: string;
}
export interface Category {
  categoryId?: number;
  id?: number;
  name?: string;
  categoryName?: string;
}
export interface City {
  cityId?: number;
  id?: number;
  name?: string;
  cityName?: string;
}
export interface ReportImage {
  imageId?: number;
  imageUrl?: string;
  url?: string;
}
export interface Report {
  id?: number;
  reportId?: number;
  title: string;
  description: string;
  estimatedCost?: number;
  status?: string;
  createdAt?: string;
  latitude?: number;
  longitude?: number;
  likesCount?: number;
  userId?: number;
  userName?: string;
  categoryId?: number;
  categoryName?: string;
  cityId?: number;
  cityName?: string;
  commentCount?: number;
  commentsCount?: number;
  reportImages?: ReportImage[];
  images?: ReportImage[];
  totalCollectedAmount?: number;
  hasDonationCase?: boolean;
}
export interface Comment {
  commentId?: number;
  id?: number;
  reportId: number;
  commentText?: string;
  text?: string;
  userName?: string;
  createdAt?: string;
}
export interface Ticket {
  id?: number;
  ticketId?: number;
  title: string;
  status?: string;
  cityId?: number;
  cityName?: string;
  createdAt?: string;
  userId?: number;
  userName?: string;
  phoneNumber?: string;
  user?: User;
  messages?: Message[];
}

export interface Message {
  id?: number;
  messageId?: number;
  ticketId: number;
  senderId?: number;
  message: string;
  isFromAdmin?: boolean;
  senderName?: string;
  createdAt?: string;
}
