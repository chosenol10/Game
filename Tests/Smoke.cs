using System;
using LifeSim;
class Smoke
{
    static int Main() { try { CheckMeals(); Run(); return 0; } catch(Exception e) { Console.Error.WriteLine(e.Message); return 1; } }
    static void CheckMeals()
    {
        var v = new Village();
        var p = v.People[0];
        p.Hunger = 80;
        for (int i=0; i<20; i++)
        {
            p.Coins = 30;
            int cost = MealRule.Price(30,p.Hunger,v.Food);
            int relief = MealRule.Relief(30,p.Hunger,v.Food);
            int expected = Math.Max(0,p.Hunger-relief);
            int treasury = v.Treasury;
            if (v.BuyMeal(p)!="ok" || v.Treasury!=treasury+cost || p.Coins!=30-cost ||
                p.Hunger!=expected || v.Hour!=0 || v.Food!=19-i || v.Meals!=i+1)
                throw new Exception("Meal transaction");
        }
        var q=v.People[1];
        int cash=q.Coins;
        if (v.BuyMeal(q)!="empty" || q.Coins!=cash || v.Meals!=20 || v.Food!=0)
            throw new Exception("Last portion");
        v=new Village();
        p=v.People[0]; p.Coins=0;
        if(v.BuyMeal(p)!="poor" || v.Food!=20 || v.Treasury!=500 || v.Meals!=0)
            throw new Exception("Insufficient coins");
        for(int coins=0;coins<=600;coins+=1)
        for(int hunger=0;hunger<=100;hunger+=1)
        foreach(int food in new[]{1,2,10,20,40,100,200})
        {
            int a=MealRule.Price(coins,hunger,food), b=MealRule.Relief(coins,hunger,food);
            if(a<1 || a>20 || b<1 || b>100) throw new Exception("Rule outside limits");
        }
    }
    static void Run()
    {
        var v = new Village();
        for (int h=1; h<=720; h++)
        {
            v.Tick();
            int sum = v.Treasury;
            foreach (var p in v.People)
            {
                sum += p.Coins;
                if (p.Coins < 0 || p.Hunger >= 100 || p.Fatigue >= 100)
                    throw new Exception(p.Name + " at hour " + h);
            }
            if (v.Hour != h || v.People.Count != 10 || sum != 600 || v.Treasury < 0 ||
                v.Food < 0 || v.Food != 20 + v.Shifts - v.Meals)
                throw new Exception("Invalid economy at hour " + h);
        }
        Console.WriteLine("PASS 720 hours; shifts={0}, meals={1}, food={2}",v.Shifts,v.Meals,v.Food);
    }
}
