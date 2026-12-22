using System;
using LifeSim;

class Play
{
    static void Main(string[] args)
    {
        var v = new Village();
        var p = v.People[0];
        p.Hunger = 80;
        string message = "ready";
        foreach (char c in args[0])
        {
            if (c == 'b') message = v.BuyMeal(p);
            else { v.Tick(); message = "tick"; }
        }
        Console.WriteLine(String.Join(",", new object[]{v.Hour,p.Coins,p.Hunger,v.Food,v.Treasury,v.Meals,
            MealRule.Price(p.Coins,p.Hunger,v.Food),message}));
    }
}
