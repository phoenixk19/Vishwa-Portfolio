import { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function About({ data }) {
  const { isEvil } = useTheme();
  const [cmdText, setCmdText] = useState('');

  const normalCommands = ["npm run build", "git push origin main", "vercel --prod", "system.status() // ready"];
  const evilCommands   = ["rm -rf /", "sudo hack --all", "inject_payload --force", "evil.exe --execute"];

  useEffect(() => {
    const commands = isEvil ? evilCommands : normalCommands;
    let commandIndex = 0;
    let commandChar = 0;
    let timeoutId;

    const commandLoop = () => {
      const command = commands[commandIndex];
      commandChar++;
      setCmdText(command.slice(0, commandChar));
      if (commandChar < command.length) {
        timeoutId = setTimeout(commandLoop, 60);
      } else {
        timeoutId = setTimeout(() => {
          commandChar = 0;
          commandIndex = (commandIndex + 1) % commands.length;
          setCmdText("");
          commandLoop();
        }, 1400);
      }
    };
    commandLoop();
    return () => clearTimeout(timeoutId);
  }, [isEvil]);

  if (!data) return null;

  return (
    <section className="content-section section" id="about">
      <div className="section-heading reveal visible">
        <span>{data.sectionLabel}</span>
        <h2 dangerouslySetInnerHTML={{ __html: data.heading }} />
      </div>

      <div className="about-grid">
        <div className="glass-panel about-copy reveal visible">
          <div className="panel-kicker">// OPERATOR BIO</div>
          {data.bio.map((paragraph, i) => (
            <p key={i} dangerouslySetInnerHTML={{ __html: paragraph }} />
          ))}
          <div className="signature" dangerouslySetInnerHTML={{ __html: data.signature.replace('— ', '— <span>').concat('</span>') }} />
        </div>

        <div className="about-console tilt-card reveal visible">
          <div className="console-top">
            <div><span></span><span></span><span></span></div>
            <b>{isEvil ? 'shadow-terminal.sh' : 'terminal.sh'}</b>
          </div>
          <div className="console-body">
            {data.consoleLines.map((line, i) => (
              <div key={i}>
                <p><i>{isEvil ? 'root@evil-vishwa:~$' : 'root@vishwa:~$'}</i> {line.prompt}</p>
                <div className="output">{line.output}</div>
              </div>
            ))}
            <p><i>{isEvil ? 'root@evil-vishwa:~$' : 'root@vishwa:~$'}</i> <span className="command-line">{cmdText}</span><span className="caret">_</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
