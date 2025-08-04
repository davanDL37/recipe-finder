"use client";

import { useCallback, useState } from "react";
import { generateRecipe, GenerateRecipeOutput } from "@/ai/flows/generate-recipe";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FridgeFeastLogo } from "./FridgeFeastLogo";
import { Loader2, X, Sparkles, Utensils, Info } from "lucide-react";

export function FridgeFeastClient() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [recipe, setRecipe] = useState<GenerateRecipeOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAddIngredient = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (newIngredient.trim() && !ingredients.includes(newIngredient.trim())) {
      setIngredients((prev) => [...prev, newIngredient.trim()]);
      setNewIngredient("");
    }
  }, [newIngredient, ingredients]);

  const handleRemoveIngredient = useCallback((ingredientToRemove: string) => {
    setIngredients((prev) => prev.filter((i) => i !== ingredientToRemove));
  }, []);

  const handleGenerateRecipe = useCallback(async () => {
    if (ingredients.length === 0) {
      toast({
        variant: "destructive",
        title: "No ingredients",
        description: "Please add some ingredients first.",
      });
      return;
    }

    setIsLoading(true);
    setRecipe(null);

    try {
      const result = await generateRecipe({ ingredients: ingredients.join(", ") });
      setRecipe(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Oops! Something went wrong.",
        description: "We couldn't generate a recipe. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [ingredients, toast]);

  return (
    <main className="container mx-auto flex min-h-screen flex-col items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-2xl space-y-8">
        <header className="text-center">
          <FridgeFeastLogo />
          <p className="mt-4 text-lg text-muted-foreground animate-in fade-in slide-in-from-top-4 duration-700">
            What treasures are hiding in your fridge? Let&apos;s find out!
          </p>
        </header>

        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <CardHeader>
            <CardTitle>Your Ingredients</CardTitle>
            <CardDescription>Add the ingredients you have on hand.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddIngredient} className="flex gap-2">
              <Input
                type="text"
                placeholder="e.g., Chicken, Tomatoes, Rice"
                value={newIngredient}
                onChange={(e) => setNewIngredient(e.target.value)}
                className="flex-grow"
                aria-label="Add new ingredient"
              />
              <Button type="submit" variant="outline">
                Add
              </Button>
            </form>
            <div className="mt-4 flex min-h-[3rem] flex-wrap gap-2 rounded-lg border p-2">
              {ingredients.length === 0 && (
                <span className="p-2 text-sm text-muted-foreground">Your ingredients will appear here...</span>
              )}
              {ingredients.map((ingredient) => (
                <div key={ingredient} className="animate-in fade-in zoom-in-95 duration-300">
                  <Badge variant="secondary" className="group p-2 text-base">
                    {ingredient}
                    <button
                      onClick={() => handleRemoveIngredient(ingredient)}
                      className="ml-2 rounded-full p-0.5 text-muted-foreground opacity-50 transition-all hover:bg-destructive hover:text-destructive-foreground group-hover:opacity-100"
                      aria-label={`Remove ${ingredient}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button
            size="lg"
            onClick={handleGenerateRecipe}
            disabled={isLoading || ingredients.length === 0}
            className="group w-full md:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Crafting your feast...
              </>
            ) : (
              <>
                Generate Recipe
                <Sparkles className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:scale-125" />
              </>
            )}
          </Button>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg font-semibold text-muted-foreground">Our AI chef is working its magic...</p>
            <p className="text-sm text-muted-foreground/70">This might take a moment.</p>
          </div>
        )}
        
        {recipe && (
          <Card className="animate-in fade-in zoom-in-95 duration-500">
            <CardHeader>
              <CardTitle className="text-3xl text-primary font-headline">{recipe.recipeName}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="flex items-center gap-2 text-xl font-semibold mb-2">
                  <Utensils className="h-5 w-5 text-accent"/>
                  Instructions
                </h3>
                <ol className="space-y-4">
                  {recipe.instructions.split(/\n(?=\d+\.)/).map((step, index) => (
                    <li key={index} className="flex gap-3">
                      <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                        {index + 1}
                      </div>
                      <p className="pt-0.5">{step.replace(/^\d+\.\s*/, '')}</p>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-xl font-semibold mb-2">
                  <Info className="h-5 w-5 text-accent"/>
                  Nutritional Information
                </h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{recipe.nutritionalInformation}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
