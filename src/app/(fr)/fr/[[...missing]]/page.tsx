import {notFound} from 'next/navigation';

// Any French address without a page answers 404 inside the French layout.
export default function Missing() {notFound();}
