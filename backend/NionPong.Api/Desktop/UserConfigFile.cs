namespace NionPong.Api.Desktop;

public static class UserConfigFile
{
    private const string Template = """
        {
          "Mqtt": {
            "Enabled": true,
            "Host": "",
            "Port": 1883,
            "Username": "",
            "Password": ""
          }
        }

        """;

    public static void CreateIfMissing(string path)
    {
        if (!File.Exists(path))
            File.WriteAllText(path, Template);
    }
}
