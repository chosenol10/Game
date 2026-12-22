using System;
using System.Collections.Generic;

namespace LifeSim
{
    public class Citizen
    {
        public string Name;
        public int Coins, Hunger, Fatigue;
        public string Action = "Chờ";
    }

    public class Village
    {
        public readonly List<Citizen> People = new List<Citizen>();
        public int Hour { get; private set; }
        public int Treasury { get; private set; }
        public int Food { get; private set; }
        public int Meals { get; private set; }
        public int Shifts { get; private set; }

        public Village()
        {
            Treasury = 500;
            Food = 20;
            foreach (string name in new[]{"Nam","Mai","Linh","An","Hà","Minh","Tú","Lan","Huy","Vy"})
                People.Add(new Citizen { Name = name, Coins = 10,
                    Hunger = People.Count * 6, Fatigue = People.Count * 8 });
        }

        public string BuyMeal(Citizen p)
        {
            if (!People.Contains(p)) return "invalid";
            if (Food == 0) return "empty";
            int cost = MealRule.Price(p.Coins, p.Hunger, Food);
            int relief = MealRule.Relief(p.Coins, p.Hunger, Food);
            if (cost < 1 || cost > 20 || relief < 1 || relief > 100) return "invalid";
            if (p.Coins < cost) return "poor";
            Consume(p, cost, relief);
            return "ok";
        }

        private void Consume(Citizen p, int cost, int relief)
        {
            Food--; Meals++; p.Coins -= cost; Treasury += cost;
            p.Hunger = Math.Max(0, p.Hunger - relief);
            p.Action = "Ăn";
        }


        public void Tick()
        {
            // Rotate priority when several citizens compete for the last meal.
            for (int i = 0; i < People.Count; i++)
            {
                Citizen p = People[(Hour + i) % People.Count];
                p.Hunger = Math.Min(100, p.Hunger + 5);
                p.Fatigue = Math.Min(100, p.Fatigue + 6);
                int eat = Food > 0 && p.Coins >= 3 ? p.Hunger : -1;
                int work = Treasury >= 3 && (Food < Balance.StockLimit || p.Coins < 6) ? 52 : -1;
                int rest = p.Fatigue;
                if (eat >= 50 && eat >= rest && eat >= work)
                {
                    Consume(p, 3, 50);
                }
                else if (rest >= 50 && rest >= work)
                {
                    p.Fatigue -= 50; p.Action = "Nghỉ";
                }
                else if (work >= 0)
                {
                    Food++; Shifts++; p.Coins += 3; Treasury -= 3;
                    p.Action = "Làm ruộng";
                }
                else p.Action = "Rảnh";
            }
            Hour++;
        }
    }
}
