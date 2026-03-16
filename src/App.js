import Header from "./components/Header/Header";
import NewClient from "./pages/NewClient/NewClient";
import NewTruck from "./pages/NewTruck/NewTruck";
import SendEmail from "./pages/SendEmail/SendEmail";
import Trucks from "./pages/Trucks/Trucks";
// Routes and Route should come from react-router-dom
import { Routes, Route } from "react-router-dom";


function App() {
  return (
    <>
      <Header />
      <main className="main-container">
        <Routes>
          <Route index element={<Trucks />} />
          <Route path="new-client" element={<NewClient />} />
          <Route path="new-truck" element={<NewTruck />} />
          <Route path="send-email" element={<SendEmail />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
