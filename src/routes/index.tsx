import { createBrowserRouter, Navigate } from 'react-router'
import { lazy, Suspense, type ReactNode } from 'react'
import { Center, Spinner } from '@chakra-ui/react'
import { PublicLayout } from '../components/layout/PublicLayout'
import { RouteError } from '../components/layout/RouteError'
import { HomePage } from '../pages/public/HomePage'
import { detectLang } from '../i18n'

// Route-level code splitting: the home page loads first, everything else on demand.
const SearchPage = lazy(() => import('../pages/public/SearchPage').then((m) => ({ default: m.SearchPage })))
const ListingPage = lazy(() => import('../pages/public/ListingPage').then((m) => ({ default: m.ListingPage })))
const LocationsPage = lazy(() => import('../pages/public/LocationPages').then((m) => ({ default: m.LocationsPage })))
const CityPage = lazy(() => import('../pages/public/LocationPages').then((m) => ({ default: m.CityPage })))
const DistrictPage = lazy(() => import('../pages/public/LocationPages').then((m) => ({ default: m.DistrictPage })))
const AgenciesPage = lazy(() => import('../pages/public/AgencyPages').then((m) => ({ default: m.AgenciesPage })))
const AgencyPage = lazy(() => import('../pages/public/AgencyPages').then((m) => ({ default: m.AgencyPage })))
const AgentPage = lazy(() => import('../pages/public/AgencyPages').then((m) => ({ default: m.AgentPage })))
const SavedPage = lazy(() => import('../pages/public/ToolPages').then((m) => ({ default: m.SavedPage })))
const ComparePage = lazy(() => import('../pages/public/ToolPages').then((m) => ({ default: m.ComparePage })))
const MortgagePage = lazy(() => import('../pages/public/ToolPages').then((m) => ({ default: m.MortgagePage })))
const MarketPage = lazy(() => import('../pages/public/ToolPages').then((m) => ({ default: m.MarketPage })))
const SellPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.SellPage })))
const PricingPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.PricingPage })))
const AboutPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.AboutPage })))
const HelpPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.HelpPage })))
const ContactPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.ContactPage })))
const LegalPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.LegalPage })))
const NotFoundPage = lazy(() => import('../pages/public/InfoPages').then((m) => ({ default: m.NotFoundPage })))

const s = (el: ReactNode) => (
  <Suspense fallback={<Center minH="60vh"><Spinner color="accent" /></Center>}>{el}</Suspense>
)

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to={`/${detectLang()}`} replace /> },
  {
    path: '/:lang',
    element: <PublicLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'search', element: s(<SearchPage />) },
      { path: 'listing/:id', element: s(<ListingPage />) },
      { path: 'locations', element: s(<LocationsPage />) },
      { path: 'locations/:city', element: s(<CityPage />) },
      { path: 'locations/:city/:district', element: s(<DistrictPage />) },
      { path: 'agencies', element: s(<AgenciesPage />) },
      { path: 'agencies/:slug', element: s(<AgencyPage />) },
      { path: 'agents/:slug', element: s(<AgentPage />) },
      { path: 'saved', element: s(<SavedPage />) },
      { path: 'compare', element: s(<ComparePage />) },
      { path: 'mortgage', element: s(<MortgagePage />) },
      { path: 'market', element: s(<MarketPage />) },
      { path: 'sell', element: s(<SellPage />) },
      { path: 'pricing', element: s(<PricingPage />) },
      { path: 'about', element: s(<AboutPage />) },
      { path: 'help', element: s(<HelpPage />) },
      { path: 'contact', element: s(<ContactPage />) },
      { path: 'legal/:doc', element: s(<LegalPage />) },
      { path: '*', element: s(<NotFoundPage />) },
    ],
  },
])
