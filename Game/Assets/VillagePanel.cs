using UnityEngine;
using LifeSim;

public class VillagePanel : MonoBehaviour
{
    Village village = new Village();
    bool running;
    float elapsed;
    Vector2 scroll;

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void StartDemo()
    {
        new GameObject("Village Demo").AddComponent<VillagePanel>();
    }

    void Update()
    {
        if (!running) return;
        elapsed += Time.deltaTime;
        if (elapsed >= .5f) { elapsed -= .5f; village.Tick(); }
    }

    void OnGUI()
    {
        GUILayout.BeginArea(new Rect(12,12,Screen.width-24,Screen.height-24), GUI.skin.box);
        scroll = GUILayout.BeginScrollView(scroll);
        GUILayout.Label("LÀNG NHỎ    /    Ngày " + (1 + village.Hour/24) + "    " + village.Hour%24 + "h");
        GUILayout.Label("Kho thực phẩm  " + village.Food + "     Quỹ làng  " + village.Treasury);
        GUILayout.BeginHorizontal();
        if (GUILayout.Button(running ? "Dừng" : "Chạy")) running = !running;
        if (GUILayout.Button("+1 giờ")) village.Tick();
        if (GUILayout.Button("+30 ngày")) for (int i=0;i<720;i++) village.Tick();
        if (GUILayout.Button("Đặt lại")) { village = new Village(); running = false; elapsed = 0; }
        GUILayout.EndHorizontal();
        foreach (var p in village.People)
        {
            GUILayout.BeginHorizontal();
            foreach (var value in new[]{p.Name,p.Action,"Xu " + p.Coins,"Đói " + p.Hunger,"Mệt " + p.Fatigue})
                GUILayout.Label(value, GUILayout.Width(100));
            GUILayout.EndHorizontal();
        }
        GUILayout.EndScrollView();
        GUILayout.EndArea();
    }
}
