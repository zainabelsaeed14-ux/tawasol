import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import { Onboarding, Splash, Welcome } from './screens/Intro'
import { AccountType, ChildData, ChildPick, SignUp } from './screens/Register'
import { ForgotPassword, Login, ResetPassword } from './screens/Account'
import { KidBubbles, KidCalm, KidCalmPick, KidFeelings, KidGames, KidHome, KidRewards, KidWhatToDo } from './screens/Kid'
import { SpecialistHome } from './screens/Parent'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/account-type" element={<AccountType />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/child" element={<ChildData />} />
        <Route path="/child/pick" element={<ChildPick />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot" element={<ForgotPassword />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/parent" element={<Navigate to="/kid" replace />} />
        <Route path="/parent/specialists" element={<Navigate to="/kid" replace />} />
        <Route path="/parent/specialists/:id" element={<Navigate to="/kid" replace />} />
        <Route path="/specialist" element={<SpecialistHome />} />
        <Route path="/kid" element={<KidHome />} />
        <Route path="/kid/feelings" element={<KidFeelings />} />
        <Route path="/kid/calm" element={<KidCalmPick />} />
        <Route path="/kid/breathe" element={<KidCalm />} />
        <Route path="/kid/bubbles" element={<KidBubbles />} />
        <Route path="/kid/rewards" element={<KidRewards />} />
        <Route path="/kid/games" element={<KidGames />} />
        <Route path="/kid/games/what-to-do" element={<KidWhatToDo />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
