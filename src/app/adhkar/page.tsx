import { WahyLoader } from '@/components/WahyLoader';
import{Suspense}from 'react';import{ADHKAR_DATA}from '@/data/adhkar';import{AdhkarClient}from '@/features/adhkar/AdhkarClient';export default function Adhkar(){return <Suspense fallback={<WahyLoader />}><AdhkarClient data={ADHKAR_DATA}/></Suspense>}
