using System;
using LifeSim;
class Smoke
{
    static int Main() { try { Run(); return 0; } catch(Exception e) { Console.Error.WriteLine(e.Message); return 1; } }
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
