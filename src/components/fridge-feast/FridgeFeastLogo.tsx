import { ChefHat } from "lucide-react";

export function FridgeFeastLogo() {
    return (
        <div className="flex items-center justify-center gap-3">
            <ChefHat className="h-10 w-10 text-primary" />
            <h1 className="text-5xl font-bold font-headline tracking-tighter">
                FridgeFeast
            </h1>
            <h3>by DAVAN LOKESH</h3>
        </div>
    );
}
