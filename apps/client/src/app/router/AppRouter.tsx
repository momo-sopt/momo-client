import { BrowserRouter, Route, Routes } from "react-router";
import TabLayout from "@/app/layouts/TabLayout";
import NotFoundPage from "@/pages/NotFoundPage";
import ChatListPage from "@/pages/chats/ChatListPage";
import HomePage from "@/pages/home/HomePage";
import SessionPartiesPage from "@/pages/home/SessionPartiesPage";
import MyPage from "@/pages/my/MyPage";
import JoinedPartiesPage from "@/pages/parties/JoinedPartiesPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<TabLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="sessions/:sessionId/parties"
            element={<SessionPartiesPage />}
          />
          <Route path="parties" element={<JoinedPartiesPage />} />
          <Route path="chats" element={<ChatListPage />} />
          <Route path="my" element={<MyPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
